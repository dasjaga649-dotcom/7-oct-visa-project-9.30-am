import React from 'react';
export default function Message({ from, text }) {
  const isUser = from === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', margin: '6px' }}>
      <div style={{ maxWidth: '75%', padding: '10px', borderRadius: '12px', background: isUser ? '#DCF8C6' : '#FFF', boxShadow: '0 1px 3px rgba(0,0,0,.12)' }}>
        <div style={{ fontSize: 14 }}>{text}</div>
      </div>
    </div>
  );
}
