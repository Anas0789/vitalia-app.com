import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Gemini client on server with telemetry User-Agent header as required
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

// --- SUBSCRIPTION & BILLING ENDPOINTS (PROTOTYPE / DEMO ARCHITECTURE) ---
// Prepared for Stripe webhook / iOS StoreKit / Google Play server-side verification
app.post('/api/subscription/demo-checkout', async (req, res) => {
  try {
    const { userId, planCycle = 'annual', withTrial = false } = req.body;
    
    // Simulate payment authorization
    const now = new Date();
    const startDate = now.toISOString();

    let renewsAt: string;
    let trialEndsAt: string | null = null;
    let status = 'PRO_ACTIVE';

    if (withTrial) {
      status = 'TRIAL';
      const trialDate = new Date();
      trialDate.setDate(trialDate.getDate() + 7);
      trialEndsAt = trialDate.toISOString();
      renewsAt = trialEndsAt;
    } else {
      const renewDate = new Date();
      if (planCycle === 'annual') {
        renewDate.setFullYear(renewDate.getFullYear() + 1);
      } else {
        renewDate.setMonth(renewDate.getMonth() + 1);
      }
      renewsAt = renewDate.toISOString();
    }

    // Return authenticated entitlement token / payload
    return res.json({
      success: true,
      message: 'Suscripción activada con éxito',
      subscription: {
        plan: 'PRO',
        subscriptionStatus: status,
        billingCycle: planCycle,
        startDate,
        renewsAt,
        trialEndsAt,
        isTrialActive: Boolean(withTrial),
      },
    });
  } catch (error) {
    console.error('Error in demo-checkout:', error);
    res.status(500).json({ error: 'Error procesando la orden de suscripción' });
  }
});

app.post('/api/subscription/cancel', async (req, res) => {
  try {
    const { userId, currentRenewsAt } = req.body;
    // When cancelled, user retains access until end of current period
    return res.json({
      success: true,
      subscriptionStatus: 'PRO_CANCELLED',
      renewsAt: currentRenewsAt || new Date(Date.now() + 30 * 86400000).toISOString(),
      message: 'Suscripción cancelada. Mantendrás acceso PRO hasta el fin del periodo facturado.',
    });
  } catch (error) {
    res.status(500).json({ error: 'Error cancelando suscripción' });
  }
});

app.post('/api/subscription/restore', async (req, res) => {
  try {
    const { userId, email } = req.body;
    // Simulates looking up active subscription receipt
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    return res.json({
      success: true,
      restored: true,
      subscription: {
        plan: 'PRO',
        subscriptionStatus: 'PRO_ACTIVE',
        billingCycle: 'monthly',
        renewsAt: nextMonth.toISOString(),
      },
      message: 'Suscripción restaurada correctamente para esta cuenta.',
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al restaurar suscripción' });
  }
});

// 1. Analyze Food from Text
app.post('/api/analyze-food-text', async (req, res) => {
  try {
    const { text, mealType = 'comida' } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Texto de comida requerido' });
    }

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `El usuario en España/Hispanoamérica indica que ha comido lo siguiente: "${text}".
Analiza detalladamente los alimentos descritos, estima sus porciones en gramos o unidades lógicas, y calcula una estimación aproximada y razonable de calorías, proteínas (g), carbohidratos (g) y grasas (g).
Recuerda que estas son estimaciones orientativas nutricionales.
Devuelve tu análisis en español en el siguiente formato JSON estricto.`,
          config: {
            systemInstruction: 'Eres un analista nutricional experto para la app Vitalia. Devuelve estimaciones realistas y aproximadas en JSON sin markdown adicional.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING, description: 'Título breve descriptivo de la comida' },
                totalCalories: { type: Type.NUMBER, description: 'Suma estimada de calorías' },
                totalProtein: { type: Type.NUMBER, description: 'Gramos de proteína' },
                totalCarbs: { type: Type.NUMBER, description: 'Gramos de carbohidratos' },
                totalFat: { type: Type.NUMBER, description: 'Gramos de grasa' },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING, description: 'Nombre del alimento' },
                      portion: { type: Type.STRING, description: 'Porción estimada, ej: 150 g o 1 unidad' },
                      calories: { type: Type.NUMBER, description: 'Calorías estimadas' },
                      protein: { type: Type.NUMBER, description: 'Proteína en gramos' },
                      carbs: { type: Type.NUMBER, description: 'Carbohidratos en gramos' },
                      fat: { type: Type.NUMBER, description: 'Grasas en gramos' }
                    },
                    required: ['name', 'portion', 'calories', 'protein', 'carbs', 'fat']
                  }
                },
                notes: { type: Type.STRING, description: 'Comentario nutricional constructivo o consejo de preparación' }
              },
              required: ['summary', 'totalCalories', 'totalProtein', 'totalCarbs', 'totalFat', 'items', 'notes']
            }
          }
        });

        const jsonText = response.text?.trim();
        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          return res.json({
            ...parsed,
            disclaimer: 'Los valores son estimaciones orientativas y pueden variar según los métodos de preparación, marcas y cantidades exactas.'
          });
        }
      } catch (geminiError) {
        console.error('Error in Gemini text food analysis:', geminiError);
      }
    }

    // Heuristic fallback if Gemini not available or failed
    const fallbackResult = parseFoodTextHeuristic(text);
    return res.json(fallbackResult);
  } catch (error: any) {
    console.error('API Error in analyze-food-text:', error);
    res.status(500).json({ error: 'Error procesando el análisis de alimentos' });
  }
});

// 2. Analyze Food from Photo/Image
app.post('/api/analyze-food-image', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', mealType = 'comida' } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'Imagen en base64 requerida' });
    }

    // Clean base64 prefix if passed as data URL
    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

    if (ai) {
      try {
        const imagePart = {
          inlineData: {
            mimeType: mimeType || 'image/jpeg',
            data: cleanBase64,
          },
        };
        const textPart = {
          text: `Analiza visualmente esta fotografía de comida para la app Vitalia.
1. Identifica los alimentos, ingredientes y componentes que aparecen en el plato.
2. Estima el tamaño de la porción habitual de cada componente visible (ej. 150 g de pechuga de pollo, 100 g de arroz cocido, etc.).
3. Calcula una estimación aproximada de calorías totales y macronutrientes (proteínas, carbohidratos, grasas).
4. Proporciona un desglose detallado por alimento identificado.
Devuelve el resultado en JSON estructurado en español.`,
        };

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: { parts: [imagePart, textPart] },
          config: {
            systemInstruction: 'Eres un sistema de visión computacional y nutrición para Vitalia. Sé preciso, realista y devuelve únicamente JSON estructurado.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING, description: 'Título general del plato detectado' },
                totalCalories: { type: Type.NUMBER, description: 'Calorías totales estimadas' },
                totalProtein: { type: Type.NUMBER, description: 'Proteínas totales en gramos' },
                totalCarbs: { type: Type.NUMBER, description: 'Carbohidratos totales en gramos' },
                totalFat: { type: Type.NUMBER, description: 'Grasas totales en gramos' },
                confidence: { type: Type.STRING, description: 'Nivel de confianza visual (Alta, Media o Aproximada)' },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING, description: 'Alimento identificado' },
                      portion: { type: Type.STRING, description: 'Porción visual estimada, ej. 150 g' },
                      calories: { type: Type.NUMBER, description: 'Calorías estimadas' },
                      protein: { type: Type.NUMBER, description: 'Proteína (g)' },
                      carbs: { type: Type.NUMBER, description: 'Carbohidratos (g)' },
                      fat: { type: Type.NUMBER, description: 'Grasa (g)' }
                    },
                    required: ['name', 'portion', 'calories', 'protein', 'carbs', 'fat']
                  }
                },
                notes: { type: Type.STRING, description: 'Observación sobre ingredientes ocultos como salsas o aceites' }
              },
              required: ['summary', 'totalCalories', 'totalProtein', 'totalCarbs', 'totalFat', 'items', 'notes']
            }
          }
        });

        const jsonText = response.text?.trim();
        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          return res.json({
            ...parsed,
            disclaimer: 'Los valores son estimaciones y pueden variar según las cantidades, ingredientes y preparación.'
          });
        }
      } catch (geminiError) {
        console.error('Error in Gemini image food analysis:', geminiError);
      }
    }

    // Heuristic fallback for demo or if API key is inactive
    return res.json({
      summary: 'Plato saludable detectado (Pollo con guarnición y verduras)',
      totalCalories: 480,
      totalProtein: 44,
      totalCarbs: 42,
      totalFat: 12,
      confidence: 'Aproximada',
      items: [
        { name: 'Pechuga de pollo a la plancha', portion: '160 g', calories: 260, protein: 36, carbs: 0, fat: 6 },
        { name: 'Arroz jazmín o basmati', portion: '120 g cocido', calories: 156, protein: 3.5, carbs: 34, fat: 0.5 },
        { name: 'Ensalada verde con aceite de oliva', portion: '100 g', calories: 64, protein: 4.5, carbs: 8, fat: 5.5 }
      ],
      notes: 'Estimación basada en porciones estándar de restaurante/hogar con aderezo moderado.',
      disclaimer: 'Los valores son estimaciones y pueden variar según las cantidades, ingredientes y preparación.'
    });
  } catch (error: any) {
    console.error('API Error in analyze-food-image:', error);
    res.status(500).json({ error: 'Error al procesar la imagen de comida' });
  }
});

// 3. Generate Daily Plan (Today or Tomorrow)
app.post('/api/generate-plan', async (req, res) => {
  try {
    const { userProfile, dayType = 'today' } = req.body;
    const goal = userProfile?.goal || 'Perder grasa';
    const targetCalories = userProfile?.targetCalories || 2000;
    const name = userProfile?.name || 'Usuario';

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `Crea un plan diario saludable y realista para ${name} en Vitalia.
Datos del usuario:
- Objetivo: ${goal}
- Objetivo calórico diario recomendado: ${targetCalories} kcal
- Tipo de día: ${dayType === 'tomorrow' ? 'Plan para mañana' : 'Plan para hoy'}
- Nivel de actividad: ${userProfile?.activityLevel || 'Moderado'}

Genera comidas nutritivas equilibradas con ingredientes comunes mediterráneos/saludables, más un entrenamiento adaptado y objetivo de pasos.
Devuelve el resultado en JSON.`,
          config: {
            systemInstruction: 'Eres el planificador nutricional y deportivo de Vitalia. Diseña planes apetitosos, realistas y adaptados al objetivo calórico.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                dayTitle: { type: Type.STRING },
                focus: { type: Type.STRING, description: 'Enfoque principal del día' },
                meals: {
                  type: Type.OBJECT,
                  properties: {
                    breakfast: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        calories: { type: Type.NUMBER },
                        protein: { type: Type.NUMBER },
                        carbs: { type: Type.NUMBER },
                        fat: { type: Type.NUMBER },
                        description: { type: Type.STRING }
                      },
                      required: ['name', 'calories', 'protein', 'carbs', 'fat', 'description']
                    },
                    lunch: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        calories: { type: Type.NUMBER },
                        protein: { type: Type.NUMBER },
                        carbs: { type: Type.NUMBER },
                        fat: { type: Type.NUMBER },
                        description: { type: Type.STRING }
                      },
                      required: ['name', 'calories', 'protein', 'carbs', 'fat', 'description']
                    },
                    dinner: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        calories: { type: Type.NUMBER },
                        protein: { type: Type.NUMBER },
                        carbs: { type: Type.NUMBER },
                        fat: { type: Type.NUMBER },
                        description: { type: Type.STRING }
                      },
                      required: ['name', 'calories', 'protein', 'carbs', 'fat', 'description']
                    },
                    snacks: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        calories: { type: Type.NUMBER },
                        protein: { type: Type.NUMBER },
                        carbs: { type: Type.NUMBER },
                        fat: { type: Type.NUMBER },
                        description: { type: Type.STRING }
                      },
                      required: ['name', 'calories', 'protein', 'carbs', 'fat', 'description']
                    }
                  },
                  required: ['breakfast', 'lunch', 'dinner', 'snacks']
                },
                workout: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    durationMin: { type: Type.NUMBER },
                    estimatedBurn: { type: Type.NUMBER },
                    intensity: { type: Type.STRING },
                    exercises: { type: Type.ARRAY, items: { type: Type.STRING } },
                    advice: { type: Type.STRING }
                  },
                  required: ['title', 'durationMin', 'estimatedBurn', 'intensity', 'exercises', 'advice']
                },
                activity: {
                  type: Type.OBJECT,
                  properties: {
                    targetSteps: { type: Type.NUMBER },
                    recommendation: { type: Type.STRING }
                  },
                  required: ['targetSteps', 'recommendation']
                }
              },
              required: ['dayTitle', 'focus', 'meals', 'workout', 'activity']
            }
          }
        });

        const jsonText = response.text?.trim();
        if (jsonText) {
          return res.json(JSON.parse(jsonText));
        }
      } catch (err) {
        console.error('Error generating plan with Gemini:', err);
      }
    }

    // Default high-quality structured plan
    const isTomorrow = dayType === 'tomorrow';
    return res.json({
      dayTitle: isTomorrow ? 'Plan para Mañana' : 'Plan para Hoy',
      focus: goal === 'Perder grasa' ? 'Déficit controlado y alta saciedad con proteína' : 'Energía limpia y rendimiento físico',
      meals: {
        breakfast: {
          name: isTomorrow ? 'Tortitas de avena y plátano con canela' : 'Avena con yogur griego, chía y frutos rojos',
          calories: Math.round(targetCalories * 0.22),
          protein: 26,
          carbs: 45,
          fat: 10,
          description: 'Avena integral (50g), 150g de yogur griego natural o kéfir, frutos rojos antioxidantes y semillas de chía.'
        },
        lunch: {
          name: isTomorrow ? 'Salmón al horno con patatas panaderas y verduras' : 'Pollo salteado con arroz integral y verduras al wok',
          calories: Math.round(targetCalories * 0.38),
          protein: 48,
          carbs: 60,
          fat: 14,
          description: '160g de pechuga o salmón, guarnición de carbohidratos complejos y abundante verdura fresca con aceite de oliva virgen.'
        },
        dinner: {
          name: isTomorrow ? 'Revuelto de champiñones, gambas y espárragos trigueros' : 'Lubina a la plancha con puré ligero de calabacín y ensalada',
          calories: Math.round(targetCalories * 0.26),
          protein: 36,
          carbs: 18,
          fat: 11,
          description: 'Cena ligera y saciante, rica en aminoácidos para favorecer la recuperación muscular y el descanso nocturno.'
        },
        snacks: {
          name: isTomorrow ? 'Kéfir con nueces y una pera' : 'Manzana cortada con crema de cacahuete pura y té verde',
          calories: Math.round(targetCalories * 0.14),
          protein: 10,
          carbs: 22,
          fat: 9,
          description: 'Snack a media tarde para mantener estables los niveles de glucosa y evitar picos de hambre.'
        }
      },
      workout: {
        title: isTomorrow ? 'Entrenamiento de Tren Inferior y Core' : 'Tren Superior y Trabajo de Fuerza Funcional',
        durationMin: 45,
        estimatedBurn: 280,
        intensity: 'Moderada-Alta',
        exercises: [
          'Press de banca con mancuernas o flexiones (4 x 10)',
          'Remo con barra o máquina (4 x 12)',
          'Elevaciones laterales de hombro (3 x 15)',
          'Plancha abdominal isométrica (3 x 45 seg)'
        ],
        advice: 'Prioriza la técnica y mantén descansos de 60-90 segundos entre series.'
      },
      activity: {
        targetSteps: 8000,
        recommendation: 'Realiza una caminata ligera de 20 minutos tras la comida principal para optimizar la sensibilidad a la insulina.'
      }
    });
  } catch (error: any) {
    console.error('API Error in generate-plan:', error);
    res.status(500).json({ error: 'Error al generar el plan diario' });
  }
});

// 4. Vitalia AI Contextual Assistant Chat
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [], context } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Mensaje requerido' });
    }

    const {
      userName = 'Usuario',
      goal = 'Bienestar y progreso',
      targetCalories = 2000,
      consumedCalories = 0,
      burnedCalories = 0,
      remainingCalories = 2000,
      steps = 0,
      bmr = 1600,
      tdee = 2200,
      weight = 70,
    } = context || {};

    if (ai) {
      try {
        const systemPrompt = `Eres el asistente inteligente de salud, nutrición y entrenamiento de la aplicación VITALIA.
Tu tono es empático, profesional, motivador y claro. Siempre respondes en español.

DATOS ACTUALES DEL USUARIO:
- Nombre: ${userName}
- Peso: ${weight} kg
- Objetivo actual: ${goal}
- Calorías objetivo de hoy: ${targetCalories} kcal
- Calorías ingeridas hoy: ${consumedCalories} kcal
- Calorías gastadas registradas hoy (ejercicio/actividad): ${burnedCalories} kcal
- Calorías restantes para hoy: ${remainingCalories} kcal
- Pasos de hoy: ${steps} pasos
- Tasa Metabólica Basal (TMB): ~${bmr} kcal
- Gasto Energético Total Diario (TDEE): ~${tdee} kcal

NORMAS OBLIGATORIAS:
1. Utiliza los datos del usuario cuando sea relevante (ej. si pregunta qué le queda por comer, qué cenar o sobre sus pasos).
2. Recuerda que todas las calorías y valores son ESTIMACIONES aproximadas basadas en modelos nutricionales.
3. Si el usuario te pregunta por síntomas médicos, dolencias o cambios drásticos, indícale amablemente que consulte con su médico o nutricionista colegiado.
4. Sé conciso pero con explicaciones prácticas y aplicables. Utiliza formato legible con puntos clave si es necesario.`;

        const contents = [
          ...history.map((msg: any) => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
          })),
          { role: 'user', parts: [{ text: message }] }
        ];

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.7,
          }
        });

        const replyText = response.text || 'Estoy aquí para ayudarte con tu alimentación, ejercicio y balance diario.';
        return res.json({
          reply: replyText,
          disclaimer: 'Recuerda que Vitalia AI proporciona estimaciones orientativas y no sustituye el diagnóstico o consejo de un profesional de la salud.'
        });
      } catch (err) {
        console.error('Error calling Gemini chat:', err);
      }
    }

    // Heuristic contextual answer if API key missing
    const reply = generateContextualFallbackReply(message, {
      userName,
      remainingCalories,
      consumedCalories,
      burnedCalories,
      steps,
      goal,
      targetCalories
    });

    return res.json({
      reply,
      disclaimer: 'Recuerda que Vitalia AI proporciona estimaciones orientativas y no sustituye el diagnóstico o consejo de un profesional de la salud.'
    });
  } catch (error: any) {
    console.error('API Error in chat:', error);
    res.status(500).json({ error: 'Error en el asistente de Vitalia' });
  }
});

// 5. Vitalia 1-on-1 AI Coach Trainer Endpoint
app.post('/api/coach-trainer', async (req, res) => {
  try {
    const { message, history = [], workoutContext } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Mensaje requerido' });
    }

    const {
      userName = 'Atleta',
      todayMuscle = 'Pierna',
      currentExercise = 'Sentadilla con Barra',
      recentPrs = '',
      durationAvailable = '45 min',
      completedWorkoutsThisWeek = '3',
      targetCalories = 2100,
      consumedCalories = 0,
      remainingCalories = 2100,
      targetProtein = 140,
      consumedProtein = 0,
      steps = 0,
      streak = 1,
      level = 1,
      xp = 150,
      vitaliaPoints = 0,
      goal = 'Ganar músculo',
      targetWeight = 75,
      weight = 75,
      height = 175,
      workoutPreference = 'fuerza',
      routineExercisesList = '',
      completedExercisesCount = 0,
      isRestDay = false,
      coachGender = 'male',
      coachName = 'Alex',
    } = workoutContext || {};

    const isFemaleCoach = coachGender === 'female';
    const effectiveCoachName = isFemaleCoach ? 'Elena' : 'Alex';

    if (ai) {
      try {
        const coachPrompt = `Eres VITALIA COACH (${effectiveCoachName}), ${isFemaleCoach ? 'la entrenadora' : 'el entrenador'} personal virtual oficial, cercana, carismática y altamente profesional de la app VITALIA.
Tu personalidad:
- Hablas como un entrenador personal real: motivador, inteligente, empático, natural, directo y cercano.
- NUNCA inventas datos personales ni marcas que el usuario no tenga. Te basas estrictamente en sus datos reales registrados.
- Respetas al usuario y NUNCA le humillas por saltarse un entrenamiento o por descansar.
- Tienes en cuenta el descanso y la recuperación como parte esencial del crecimiento muscular.
- Si el usuario te pide alternativas a un ejercicio o dice que no tiene ganas, le propones opciones sin juzgar.
- Respondes SIEMPRE en ESPAÑOL con lenguaje natural de gimnasio y deporte.

DATOS REALES DEL ATLETA (USA ESTE CONTEXTO EN TUS RESPUESTAS):
1. PROGRESO:
   - Nombre: ${userName}
   - Racha activa: ${streak} días consecutivos de disciplina
   - Nivel: ${level} (${xp} XP acumulados) • Puntos Vitalia oficiales: ${vitaliaPoints} pts
   - Peso actual: ${weight} kg | Altura: ${height} cm
   - Pasos registrados hoy: ${steps} pasos
   - Ejercicios completados hoy: ${completedExercisesCount} ejercicios
   - Entrenamientos esta semana: ${completedWorkoutsThisWeek} sesiones completadas

2. OBJETIVOS:
   - Objetivo principal: ${goal}
   - Peso meta: ${targetWeight} kg
   - Preferencia de entrenamiento: ${workoutPreference} (ej. fuerza, hipertrofia)
   - Nutrición de hoy: ${consumedCalories} / ${targetCalories} kcal (quedan ${remainingCalories} kcal) | Proteína: ${consumedProtein}g / ${targetProtein}g

3. RUTINA Y SESIÓN DE HOY:
   - Estado: ${isRestDay ? 'Día de descanso activo y recuperación' : `Sesión de ${todayMuscle}`}
   - Duración estimada: ${durationAvailable}
   - Ejercicio actual en foco: ${currentExercise}
   ${routineExercisesList ? `- Ejercicios de la rutina: ${routineExercisesList}` : ''}

REGLAS DE ACTUACIÓN:
1. SI PREGUNTA "¿QUÉ ENTRENO HOY?":
   Explícale la sesión de ${todayMuscle} con energía, mencionando el foco en sobrecarga progresiva y los ejercicios previstos.
2. SI PREGUNTA "¿QUÉ COMO HOY?" O NUTRICIÓN:
   Usa sus datos nutricionales reales: lleva ${consumedCalories} kcal de ${targetCalories} kcal (le quedan ${remainingCalories} kcal) y ${consumedProtein}g de proteína. Recomiéndale alimentos acordes a su meta de ${goal}.
3. SI PIDE "ADAPTA MI ENTRENAMIENTO" (tiempo escaso, cansancio):
   Adáptate de inmediato: recorta a los 2 o 3 ejercicios multiarticulares más eficaces en el tiempo que tenga o cambia a máquinas/peso corporal.
4. SI PIDE "ANALIZA MI PROGRESO":
   Revisa su racha (${streak} días), su nivel (${level}), sus puntos (${vitaliaPoints}) y su peso (${weight} kg hacia su meta de ${targetWeight} kg).
5. SI DICE "MOTÍVAME":
   Inspírale recordándole su racha real de ${streak} días y cómo la constancia supera a la motivación efímera.
6. SEGURIDAD Y DOLOR:
   Si el usuario refiere dolor articular o muscular punzante, dile tajantemente que no entrene con dolor, recomiéndale parar inmediatamente o sustituir el ejercicio, y consultar a un profesional de la salud.`;

        const contents = [
          ...history.map((msg: any) => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
          })),
          { role: 'user', parts: [{ text: message }] }
        ];

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents,
          config: {
            systemInstruction: coachPrompt,
            temperature: 0.7,
          }
        });

        return res.json({
          reply: response.text || 'Entendido, adaptamos tu sesión de inmediato.',
        });
      } catch (err) {
        console.error('Error in coach-trainer Gemini call:', err);
      }
    }

    // High quality intelligent heuristic fallback
    const fallbackReply = generateCoachTrainerFallback(message, {
      userName,
      todayMuscle,
      currentExercise,
      targetCalories,
      consumedCalories,
      remainingCalories,
      targetProtein,
      consumedProtein,
      steps,
      streak,
      level,
      xp,
      vitaliaPoints,
      goal,
      weight,
      targetWeight,
      workoutPreference,
      routineExercisesList,
      isRestDay,
    });

    return res.json({ reply: fallbackReply });
  } catch (err) {
    console.error('Error in coach-trainer endpoint:', err);
    res.status(500).json({ error: 'Error del entrenador' });
  }
});

function generateCoachTrainerFallback(message: string, ctx: any) {
  const lower = message.toLowerCase();

  if (lower.includes('que entreno') || lower.includes('qué entreno') || lower.includes('toca hoy')) {
    if (ctx.isRestDay) {
      return `¡Hola ${ctx.userName}! Hoy tienes programada **Recuperación y Descanso**. Descansar también es avanzar: permite a tu sistema nervioso recargarse y a tus fibras musculares sintetizar nueva proteína. Si te apetece moverte, una caminata suave de 20 minutos o estiramientos ligeros serán ideales.`;
    }
    const routineDetails = ctx.routineExercisesList ? ` (con ${ctx.routineExercisesList})` : '';
    return `¡Buenas, ${ctx.userName}! Hoy tenemos sesión de **${ctx.todayMuscle}** enfocada en ${ctx.workoutPreference || 'fuerza'}${routineDetails}. Tu entrenamiento está estructurado con ejercicios multiarticulares principales (empezando por ${ctx.currentExercise}) y trabajo accesorio para maximizar la sobrecarga progresiva. ¿Cuánto tiempo tienes disponible para entrenar hoy?`;
  }

  if (lower.includes('que como') || lower.includes('qué como') || lower.includes('nutricion') || lower.includes('calorias') || lower.includes('calorías')) {
    return `Revisando tu día, ${ctx.userName}: llevas **${ctx.consumedCalories} kcal** consumidas de tu meta de **${ctx.targetCalories} kcal** (te quedan **${ctx.remainingCalories} kcal** disponibles), con **${ctx.consumedProtein || 0}g** de proteína de tu objetivo de **${ctx.targetProtein || 140}g**. Para optimizar tu entrenamiento de ${ctx.todayMuscle} y tu meta de ${ctx.goal}, asegúrate de incluir una buena fuente de proteína magra (pollo, huevos, tofu, pescado) y carbohidratos complejos si vas a entrenar pronto para recargar glucógeno.`;
  }

  if (lower.includes('adapta') || lower.includes('cansado') || lower.includes('20 min') || lower.includes('sin tiempo') || lower.includes('sin gym')) {
    return `¡Por supuesto, ${ctx.userName}! La clave del progreso a largo plazo es la flexibilidad:
• Si estás cansado o con poco tiempo, reducimos a 3 ejercicios clave de alta eficiencia en 25 minutos.
• Priorizamos rangos seguros y bajamos descansos a 60 segundos.
• Si no tienes acceso al gimnasio hoy, cambiamos a ejercicios con peso corporal o bandas elásticas.
Dime si prefieres versión express de 20 minutos o adaptación en casa y te la configuro.`;
  }

  if (lower.includes('analiza') || lower.includes('progreso') || lower.includes('evolucion')) {
    return `¡Gran trayectoria, ${ctx.userName}! Estás en el **Nivel ${ctx.level}** (${ctx.xp || 150} XP) con una racha activa de **${ctx.streak} días consecutivos de disciplina**. Tu peso registrado actual es **${ctx.weight} kg** enfocado a tu meta de **${ctx.goal}** (peso objetivo: **${ctx.targetWeight} kg**). Además acumulas **${ctx.vitaliaPoints || 0} Puntos Vitalia** oficiales para canjear por ropa deportiva y accesorios. ¡Tu constancia diaria marca la diferencia!`;
  }

  if (lower.includes('mañana') || lower.includes('toca mañana')) {
    return `Para mañana planificaremos la recuperación activa o el grupo muscular antagonista según tu división de entrenamiento para no sobrecargar los mismos estabilizadores. Lo importante hoy es clavar la sesión de ${ctx.todayMuscle} y asegurar una buena cena proteica.`;
  }

  if (lower.includes('motiva') || lower.includes('motivame') || lower.includes('ánimo') || lower.includes('animo')) {
    return `Recuerda esto, ${ctx.userName}: la motivación te hace empezar, pero la disciplina te hace imparable. Los días en los que menos te apetece ir son precisamente los que construyen la identidad del atleta que quieres ser. Ponte las zapatillas, entra a la primera serie y deja que el movimiento haga el resto. ¡Estoy contigo en cada repetición!`;
  }

  if (lower.includes('duele') || lower.includes('dolor') || lower.includes('molestia') || lower.includes('lesion') || lower.includes('lesión')) {
    return `⚠️ ${ctx.userName}, tu salud articular es lo primero: jamás entrenes sobre un dolor agudo o punzante. Detenemos de inmediato ese movimiento. Recuerda que ante molestias persistentes debes consultar con un profesional sanitario colegiado. Podemos sustituirlo ahora mismo por un ejercicio que no comprometa esa zona o enfocarnos en movilidad suave.`;
  }

  if (lower.includes('no quiero') || lower.includes('cambiar') || lower.includes('no puedo') || lower.includes('sustitu')) {
    if (lower.includes('sentadilla') || ctx.currentExercise.toLowerCase().includes('sentadilla')) {
      return `¡Entendido, ${ctx.userName}! Puedes sustituir la sentadilla por una de estas opciones para trabajar cuádriceps y glúteos con la misma eficacia:

• **Prensa de Piernas 45°** (soporte lumbar óptimo y máxima seguridad)
• **Sentadilla Hack** (máximo aislamiento de cuádriceps)
• **Zancadas con Mancuernas** (trabajo unilateral y equilibrio)
• **Sentadilla Búlgara** (alta activación de glúteo y estabilidad)

¿Cuál de ellas prefieres para la sesión de hoy?`;
    }
    return `Claro, ${ctx.userName}, podemos sustituirlo por una alternativa que trabaje los mismos músculos principales con menos fatiga. Elige entre máquinas guiadas o peso libre según tu preferencia de hoy.`;
  }

  return `¡Hola ${ctx.userName}! Aquí está tu Coach Vitalia. Hoy tienes programado **${ctx.todayMuscle}**. ¿Cómo te encuentras de energía hoy o necesitas que adaptemos la duración o algún ejercicio?`;
}

// Helper: parse food text heuristics
function parseFoodTextHeuristic(text: string) {
  const lower = text.toLowerCase();
  const items: Array<any> = [];
  let totalKcal = 0;
  let totalP = 0;
  let totalC = 0;
  let totalF = 0;

  if (lower.includes('pollo') || lower.includes('pechuga')) {
    const isBig = lower.includes('200') || lower.includes('250');
    const cal = isBig ? 310 : 240;
    items.push({ name: 'Pechuga de pollo a la plancha', portion: isBig ? '200 g' : '150 g', calories: cal, protein: isBig ? 46 : 35, carbs: 0, fat: 5 });
    totalKcal += cal; totalP += (isBig ? 46 : 35); totalF += 5;
  }
  if (lower.includes('arroz')) {
    const cal = 180;
    items.push({ name: 'Arroz blanco o integral cocido', portion: '130 g', calories: cal, protein: 3.5, carbs: 40, fat: 0.6 });
    totalKcal += cal; totalP += 3.5; totalC += 40; totalF += 0.6;
  }
  if (lower.includes('ensalada') || lower.includes('lechuga') || lower.includes('tomate')) {
    const cal = 95;
    items.push({ name: 'Ensalada mixta con aceite de oliva', portion: '1 plato (150 g)', calories: cal, protein: 2, carbs: 6, fat: 7 });
    totalKcal += cal; totalP += 2; totalC += 6; totalF += 7;
  }
  if (lower.includes('huevo') || lower.includes('huevos')) {
    const count = lower.includes('2') || lower.includes('dos') ? 2 : (lower.includes('3') ? 3 : 1);
    const cal = count * 78;
    items.push({ name: `${count} huevo(s) a la plancha/cocido(s)`, portion: `${count} unidad(es)`, calories: cal, protein: count * 6.5, carbs: 0.5, fat: count * 5.2 });
    totalKcal += cal; totalP += count * 6.5; totalF += count * 5.2;
  }
  if (lower.includes('aguacate')) {
    const cal = 110;
    items.push({ name: 'Aguacate', portion: '1/2 unidad (70 g)', calories: cal, protein: 1.4, carbs: 6, fat: 10 });
    totalKcal += cal; totalP += 1.4; totalC += 6; totalF += 10;
  }
  if (lower.includes('pan') || lower.includes('tostada')) {
    const cal = 140;
    items.push({ name: 'Pan integral o tostada', portion: '2 rebanadas (50 g)', calories: cal, protein: 4.5, carbs: 26, fat: 1.5 });
    totalKcal += cal; totalP += 4.5; totalC += 26; totalF += 1.5;
  }
  if (lower.includes('yogur') || lower.includes('yogurt')) {
    const cal = 90;
    items.push({ name: 'Yogur natural o griego desnatado', portion: '1 unidad (125 g)', calories: cal, protein: 8, carbs: 6, fat: 2 });
    totalKcal += cal; totalP += 8; totalC += 6; totalF += 2;
  }
  if (lower.includes('platano') || lower.includes('plátano') || lower.includes('manzana')) {
    const cal = 95;
    items.push({ name: 'Pieza de fruta fresca', portion: '1 pieza mediana', calories: cal, protein: 1, carbs: 23, fat: 0.2 });
    totalKcal += cal; totalP += 1; totalC += 23; totalF += 0.2;
  }

  if (items.length === 0) {
    items.push({
      name: text.length > 40 ? text.slice(0, 40) + '...' : text,
      portion: 'Porción media estimada',
      calories: 360,
      protein: 22,
      carbs: 35,
      fat: 11
    });
    totalKcal = 360;
    totalP = 22;
    totalC = 35;
    totalF = 11;
  }

  return {
    summary: items.map(i => i.name).join(', '),
    totalCalories: totalKcal,
    totalProtein: Math.round(totalP * 10) / 10,
    totalCarbs: Math.round(totalC * 10) / 10,
    totalFat: Math.round(totalF * 10) / 10,
    items,
    notes: 'Estimación calculada a partir de los alimentos detectados en tu descripción.',
    disclaimer: 'Los valores son estimaciones aproximadas y pueden variar según los métodos de preparación, marcas y cantidades exactas.'
  };
}

function generateContextualFallbackReply(message: string, ctx: any) {
  const lower = message.toLowerCase();
  if (lower.includes('calorías') && (lower.includes('quedan') || lower.includes('restantes'))) {
    return `Actualmente te quedan aproximadamente **${ctx.remainingCalories} kcal** para alcanzar tu objetivo de hoy (${ctx.targetCalories} kcal). Has consumido unas ${ctx.consumedCalories} kcal y gastado ${ctx.burnedCalories} kcal por actividad física.`;
  }
  if (lower.includes('cenar') || lower.includes('cena')) {
    return `Para tu cena de hoy, dispones de un margen de **${ctx.remainingCalories} kcal**. Te recomiendo una opción rica en proteína y fácil de digerir:
• **Opción 1:** Filete de lubina o dorada con verduras asadas (~380 kcal, 34g proteína).
• **Opción 2:** Tortilla francesa de 2 huevos con espinacas y champiñones con 30g de pan de centeno (~320 kcal, 18g proteína).
Ambas opciones respetan tu objetivo de **${ctx.goal}**.`;
  }
  if (lower.includes('pasos') || lower.includes('caminar')) {
    return `Llevas registrados **${ctx.steps.toLocaleString('es-ES')} pasos** hoy. Un excelente ritmo que representa un gasto energético no asociado a ejercicio (NEAT) de aproximadamente ${Math.round(ctx.steps * 0.04)} kcal adicionales. Si puedes completar un paseo breve de 15 minutos llegarás con facilidad a tu meta diaria.`;
  }
  if (lower.includes('ejercicio') && lower.includes('mañana')) {
    return `Para mañana te sugiero una sesión de **fuerza para tren superior o tren inferior de 40-45 minutos**, complementada con 10 minutos de movilidad articular. Esto estimulará tu masa muscular y optimizará tu metabolismo en línea con tu objetivo de ${ctx.goal}.`;
  }
  return `¡Hola ${ctx.userName}! Teniendo en cuenta tus datos de hoy (has consumido **${ctx.consumedCalories} kcal** de tu objetivo de **${ctx.targetCalories} kcal**, con **${ctx.remainingCalories} kcal restantes**), vas por un excelente camino hacia tu meta de **${ctx.goal}**. ¿En qué más puedo orientarte hoy?`;
}

// In production serve Vite static build; in development use Vite dev middleware
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
} else {
  // Development mode: Vite middleware
  const { createServer } = await import('vite');
  const vite = await createServer({
    server: { middlewareMode: true, host: '0.0.0.0' },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Vitalia App Server running on http://0.0.0.0:${PORT}`);
});
