import React, { useState } from 'react';
import Message from './Message';
import { queryNLP, startApplication, saveDetail } from '../services/api';

export default function ChatWindow({ user }) {
  const [messages, setMessages] = useState([{ from: 'bot', text: `Hi ${user?.name || 'Guest'}, how can I help with visas today?` }]);
  const [input, setInput] = useState('');
  const [currentApp, setCurrentApp] = useState(null);
  const [pendingMissing, setPendingMissing] = useState([]);

  const push = (m) => setMessages(prev => [...prev, m]);

  const handleSend = async () => {
    if (!input) return;
    push({ from: 'user', text: input });
    // Step 1: parse via NLP
    const nlpResp = await queryNLP(input);
    const parsed = nlpResp.data || {};
    push({ from: 'bot', text: `I detected: country=${parsed.country || 'unknown'}, visa=${parsed.visaType || 'unknown'}. Starting application...` });

    // start application (uses user.id)
    const startResp = await startApplication({ userId: user.id, targetCountry: parsed.country || 'unknown', visaType: parsed.visaType || 'tourist' });
    setCurrentApp(startResp.data.application);
    push({ from: 'bot', text: `Application created (id: ${startResp.data.application.id}). I will now ask for missing fields one at a time.` });

    // get missing fields from backend response
    const missing = startResp.data.rule?.requirementSchema ? Object.keys(startResp.data.rule.requirementSchema) : ['fullName', 'passportNumber', 'travelDates'];
    setPendingMissing(missing);
    if (missing.length) push({ from: 'bot', text: `Please provide: ${missing[0]}` });
    setInput('');
  };

  // If we're in the middle of collecting missing fields, use Save endpoint
  React.useEffect(() => {
    if (!pendingMissing.length) return;
    // wait for user's next message — handled in handleSave below
  }, [pendingMissing]);

  const handleSave = async (fieldValue) => {
    if (!currentApp || pendingMissing.length === 0) return;
    const fieldName = pendingMissing[0];
    const saveResp = await saveDetail({ appId: currentApp.id, fieldName, fieldValue });
    setCurrentApp(saveResp.data.application);
    const missing = saveResp.data.missingFields || [];
    setPendingMissing(missing);
    if (missing.length) push({ from: 'bot', text: `Thanks. Please provide: ${missing[0]}` });
    else push({ from: 'bot', text: 'All required fields received. Would you like me to attempt automatic submission (if available)?' });
  };

  const onSubmitClicked = async () => {
    if (!currentApp) return;
    // call submit endpoint
    const res = await fetch(`http://localhost:4000/api/application/${currentApp.id}/submit`, { method: 'POST', headers: {'content-type': 'application/json'}});
    const j = await res.json();
    push({ from: 'bot', text: j.message || JSON.stringify(j) });
  };

  // UI: single input toggles between general queries and field values
  const onSendClick = async () => {
    if (!currentApp || pendingMissing.length === 0) {
      await handleSend();
    } else {
      // treat input as answer to pending missing field
      push({ from: 'user', text: input });
      await handleSave(input);
      setInput('');
    }
  };

  return (
    <div style={{ width: '640px', margin: '20px auto', border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
      <div style={{ height: 420, overflowY: 'auto', background: '#f6f6f6', padding: 12 }}>
        {messages.map((m, i) => <Message key={i} from={m.from} text={m.text} />)}
      </div>

      <div style={{ display: 'flex', marginTop: 8 }}>
        <input value={input} onChange={e => setInput(e.target.value)} style={{ flex: 1, padding: 10 }} placeholder={currentApp && pendingMissing.length ? `Answer: ${pendingMissing[0]}` : 'Ask about visa or say "Apply for Japan tourist"'} />
        <button onClick={onSendClick} style={{ marginLeft: 8, padding: '10px 16px' }}>Send</button>
        <button onClick={onSubmitClicked} style={{ marginLeft: 8, padding: '10px 16px' }}>Submit</button>
      </div>
    </div>
  );
}
