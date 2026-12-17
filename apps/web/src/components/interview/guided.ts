import { redactContacts, type InterviewInput, type InterviewTurn } from '@hyrkode/shared';

function highlight(text: string) {
  const lines = redactContacts(text).split(/[\n•;]+/).map(s => s.trim()).filter(s => s.length > 6);
  const line = lines.find(s => /built|led|improved|designed|created|managed|implemented|project|developed|skills|बनाया|परियोजना/i.test(s))
    ?? lines.find(s => s.length > 15) ?? lines[0];
  return line?.slice(0, 95).trim();
}

// No provider or network request in guided mode. Only describe observable features.
export function guided(input: InterviewInput): InterviewTurn {
  const { role, level, company, resume, history, count, language } = input;
  const hi = language === 'hi-IN';
  const job = role + (company ? (hi ? ' (' + company + ')' : ' at ' + company) : '');
  const n = history.length;
  const last = history.at(-1)?.answer ?? '';
  const metric = /\d|प्रतिशत|percent/i;
  const short = (s: string) => s.trim().split(/\s+/).length < 18;
  if (n === count) {
    const numbers = history.filter(h => metric.test(h.answer)).length;
    const brief = history.findIndex(h => short(h.answer));
    return {
      observations: [
        hi ? n + ' जवाबों में से ' + numbers + ' में आपने संख्याओं का इस्तेमाल किया।'
          : numbers + ' of ' + n + ' answers mentioned numbers. Check that each number helps explain an outcome.',
        brief >= 0 ? (hi ? 'सवाल ' + (brief + 1) + ' का जवाब 18 शब्दों से छोटा था।'
          : 'Your answer to question ' + (brief + 1) + ' was under 18 words.')
          : (hi ? 'हर जवाब कम से कम 18 शब्दों का था।' : 'Every answer contained at least 18 words.'),
      ],
      nextSteps: [
        hi ? 'सवाल ' + Math.max(1, brief + 1) + ' दोहराएँ। स्थिति, अपना फैसला और नतीजा बताएं।'
          : 'Retry question ' + Math.max(1, brief + 1) + '. Explain the situation, what you personally decided, and the result.',
        numbers ? (hi ? 'एक आंकड़ा चुनें और उसे मापने का तरीका समझाएँ।' : 'Pick one figure and explain the baseline and how you measured it.')
          : (hi ? 'एक ठोस उदाहरण और उसके असर का सबूत दें।' : 'Add a concrete outcome, such as time saved or feedback from a user.'),
      ],
    };
  }
  const project = highlight(resume);
  const detail = highlight(last);
  const focus = detail ? '“' + detail + '”' : (hi ? 'उस काम' : 'that work');
  const senior = level === 'Senior';
  const questions = hi ? [
    project ? 'आपके रिज़्यूमे में “' + project + '” है। इसमें आपका कौन सा योगदान ' + job + ' के लिए उपयोगी होगा?' : job + ' के लिए सबसे उपयोगी अनुभव के बारे में बताइए।',
    short(last) ? focus + ' से जुड़ा एक उदाहरण देकर बताइए कि आपने खुद क्या किया?' : focus + ' में आपने कौन सा विकल्प छोड़ा और क्यों?',
    metric.test(last) ? 'आपने जो आंकड़ा बताया उसे कैसे जाँचा?' : focus + ' का असर आपने कैसे मापा?',
    senior ? 'इस फैसले से दो टीमों में मतभेद हो तो आप कैसे सुलझाएँगे?' : 'अगर इसके लिए समय आधा हो जाए तो आपकी पहली प्राथमिकता क्या होगी?',
    focus + ' में सबसे बड़ा जोखिम क्या है और आप उसे कैसे पहचानेंगे?',
    job + ' में एक नए साथी को आप यह तरीका कैसे समझाएँगे?',
    'इस चर्चा के आधार पर अगले महीने आप किस कौशल पर काम करेंगे और कैसे?',
  ] : [
    project ? 'Your résumé mentions “' + project + '”. Which part did you own that would help you as a ' + job + '?' : 'Which experience best prepares you to work as a ' + job + '?',
    short(last) ? 'You mentioned ' + focus + '. Can you walk me through one specific action you personally took?' : 'Thinking about ' + focus + ', what alternative did you reject and why?',
    metric.test(last) ? 'How did you verify the figure in your last answer and distinguish your contribution from other factors?' : 'How would you measure the impact of ' + focus + '?',
    senior ? 'If two teams disagreed about that approach, how would you align them on a decision?' : level === 'Mid level' ? 'What would you delegate if you had half the time for that work?' : 'If you had half the time for that task, what would you prioritize?',
    'What is the biggest risk in ' + focus + ', and how would you catch it early?',
    'As a ' + job + ', how would you explain that trade-off to a new colleague?',
    'Based on this conversation, which skill would you improve in your first month and how?',
  ];
  return { question: questions[n]! };
}
