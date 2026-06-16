// AI Health Assistant — rule-based symptom checker
// In production, replace with an NLP/ML model or third-party medical API

const symptomMap = {
  fever:        { conditions: ['Flu', 'COVID-19', 'Malaria', 'Typhoid'], specialization: 'General Physician', urgency: 'moderate' },
  cough:        { conditions: ['Common Cold', 'Bronchitis', 'Asthma', 'COVID-19'], specialization: 'Pulmonologist', urgency: 'low' },
  'chest pain': { conditions: ['Angina', 'Heart Attack', 'Costochondritis', 'GERD'], specialization: 'Cardiologist', urgency: 'high' },
  headache:     { conditions: ['Migraine', 'Tension Headache', 'Hypertension', 'Sinusitis'], specialization: 'Neurologist', urgency: 'low' },
  'stomach pain': { conditions: ['Gastritis', 'Appendicitis', 'IBS', 'Ulcer'], specialization: 'Gastroenterologist', urgency: 'moderate' },
  dizziness:    { conditions: ['Vertigo', 'Low Blood Pressure', 'Anemia', 'Inner Ear Infection'], specialization: 'ENT Specialist', urgency: 'moderate' },
  'skin rash':  { conditions: ['Allergy', 'Eczema', 'Psoriasis', 'Contact Dermatitis'], specialization: 'Dermatologist', urgency: 'low' },
  'back pain':  { conditions: ['Muscle Strain', 'Disc Herniation', 'Kidney Stone', 'Sciatica'], specialization: 'Orthopedist', urgency: 'low' },
  fatigue:      { conditions: ['Anemia', 'Hypothyroidism', 'Diabetes', 'Depression'], specialization: 'General Physician', urgency: 'low' },
  vomiting:     { conditions: ['Food Poisoning', 'Gastroenteritis', 'Migraine', 'Appendicitis'], specialization: 'Gastroenterologist', urgency: 'moderate' },
};

const faqMap = {
  'how to book appointment': 'Go to Find Doctors, select a doctor, choose a date and time slot, confirm booking.',
  'download prescription': 'Open Prescriptions section, find your prescription and click the PDF download button.',
  'how to pay': 'After booking, you\'ll be redirected to payment. We accept cards via Stripe and UPI.',
  'cancel appointment': 'Go to My Appointments, select the appointment, and click Cancel. Refunds are processed in 3-5 days.',
};

// @route POST /api/ai/symptom-check
exports.checkSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body;   // array of symptom strings
    if (!symptoms || !symptoms.length)
      return res.status(400).json({ success: false, message: 'Please provide at least one symptom' });

    const results = [];
    const allConditions = new Set();
    let highestUrgency = 'low';
    let recommendedSpec = 'General Physician';

    symptoms.forEach(s => {
      const key = s.toLowerCase().trim();
      const match = symptomMap[key] || Object.entries(symptomMap).find(([k]) => key.includes(k))?.[1];
      if (match) {
        results.push({ symptom: s, ...match });
        match.conditions.forEach(c => allConditions.add(c));
        if (match.urgency === 'high') { highestUrgency = 'high'; recommendedSpec = match.specialization; }
        else if (match.urgency === 'moderate' && highestUrgency !== 'high') {
          highestUrgency = 'moderate'; recommendedSpec = match.specialization;
        }
      }
    });

    const urgencyMessages = {
      high:     '⚠️ Some symptoms suggest a potentially serious condition. Please seek medical attention immediately.',
      moderate: 'Some symptoms need attention. Please consult a doctor soon.',
      low:      'Symptoms appear mild. Monitor and consult a doctor if they worsen.',
    };

    res.json({
      success: true,
      data: {
        analyzed: results,
        possibleConditions: [...allConditions].slice(0, 5),
        urgency: highestUrgency,
        urgencyMessage: urgencyMessages[highestUrgency],
        recommendedSpecialization: recommendedSpec,
        disclaimer: 'This is an AI-generated suggestion only. Please consult a qualified doctor for diagnosis.'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/ai/chat
exports.chatbot = async (req, res) => {
  try {
    const { message } = req.body;
    const lower = message.toLowerCase();

    let reply = "I'm here to help! You can ask me about symptoms, appointments, prescriptions, or general health questions.";

    for (const [q, a] of Object.entries(faqMap)) {
      if (lower.includes(q)) { reply = a; break; }
    }

    if (lower.includes('emergency') || lower.includes('sos'))
      reply = '🚨 If this is a medical emergency, call 108 (ambulance) immediately or use the SOS button in the app.';
    else if (lower.includes('covid'))
      reply = 'For COVID-19 concerns: isolate, monitor symptoms (fever, cough, loss of taste/smell). Consult a doctor if severe. Get vaccinated if not already.';
    else if (lower.includes('symptom'))
      reply = 'Please use our Symptom Checker tool for a detailed analysis. Go to AI Assistant > Symptom Checker.';

    res.json({ success: true, reply, timestamp: new Date() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
