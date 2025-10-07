import React from 'react';
import ChatWindow from './components/ChatWindow';

// For demo, a fake user. Replace with real auth flow.
const demoUser = {
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Adhikari Das',
  email: 'adhikari@example.com',
  nationality: 'India',
  passportNumber: 'A1234567'
};

export default function App() {
  return (
    <div>
      <h2 style={{ textAlign: 'center' }}>GlobalVisaBot — Demo</h2>
      <ChatWindow user={demoUser} />
    </div>
  );
}
