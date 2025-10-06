// import React, { useState, useEffect } from 'react';
// import { post, get } from '../api';
// import { useNavigate } from 'react-router-dom';
// export default function FeedbackPage(){
//   const nav = useNavigate();
//   const token = localStorage.getItem('token');
//   const [text,setText]=useState('');
//   const [res,setRes]=useState(null);
//   const [items,setItems]=useState([]);
//   useEffect(()=>{ if (!token) nav('/login'); (async ()=>{ const d = await get('/api/feedback/', token); setItems(d); })(); },[]);
//   const submit = async (e)=>{ e.preventDefault(); setRes(null); const d = await post('/api/feedback/', {text}, token); if (d.id) { setRes({sentiment:d.sentiment,score:d.score}); setText(''); setItems(prev=>[d,...prev]); } else setRes({error: d.detail || 'Error'}); };
//   return (
//     <div style={{padding:20}}>
//       <h2>Submit Feedback</h2>
//       <form onSubmit={submit}><div><textarea required rows={4} cols={60} value={text} onChange={e=>setText(e.target.value)} /></div><div style={{marginTop:8}}><button type="submit">Send</button></div></form>
//       {res && (res.error ? <div style={{color:'red'}}>{res.error}</div> : <div>Sentiment: <b>{res.sentiment}</b> (score: {res.score})</div>)}
//       <hr />
//       <h3>Your feedback</h3>
//       <ul>{items.map(it=>(<li key={it.id}><div>{it.text}</div><div><small>{it.sentiment} — {new Date(it.created_at).toLocaleString()}</small></div></li>))}</ul>
//     </div>
//   );
// }
import React, { useState, useEffect } from 'react';
import { post, get } from '../api';
import { useNavigate } from 'react-router-dom';

export default function FeedbackPage() {
  const nav = useNavigate();
  const token = localStorage.getItem('token');
  const [text, setText] = useState('');
  const [res, setRes] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!token) nav('/login');
    (async () => {
      const d = await get('/api/feedback/', token);
      setItems(d);
    })();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setRes(null);
    const d = await post('/api/feedback/', { text }, token);
    if (d.id) {
      setRes({ sentiment: d.sentiment, score: d.score });
      setText('');
      setItems(prev => [d, ...prev]);
    } else {
      setRes({ error: d.detail || 'Error' });
    }
  };

  
  const handleLogout = () => {
    localStorage.removeItem('token');
    nav('/'); // redirect to home page
  };

  return (
    <div style={{ padding: 20, backgroundColor: '#f9fafb', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Submit Feedback</h2>
        {/* ✅ Logout Button */}
        <button 
          onClick={handleLogout} 
          style={{
            backgroundColor: '#e63946',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>

      <form onSubmit={submit}>
        <div>
          <textarea
            required
            rows={4}
            cols={60}
            value={text}
            onChange={e => setText(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '16px',
              borderRadius: '8px',
              border: '1px solid #ccc'
            }}
          />
        </div>
        <div style={{ marginTop: 8 }}>
          <button
            type="submit"
            style={{
              backgroundColor: '#457b9d',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Send
          </button>
        </div>
      </form>

      {res && (
        res.error
          ? <div style={{ color: 'red', marginTop: 10 }}>{res.error}</div>
          : <div style={{ marginTop: 10 }}>Sentiment: <b>{res.sentiment}</b> (score: {res.score})</div>
      )}

      <hr />

      <h3>Your Feedback</h3>
      <ul>
        {items.map(it => (
          <li key={it.id} style={{ marginBottom: 10 }}>
            <div>{it.text}</div>
            <div>
              <small>{it.sentiment} — {new Date(it.created_at).toLocaleString()}</small>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
