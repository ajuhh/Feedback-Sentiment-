import React from 'react';
import { useNavigate } from 'react-router-dom';
export default function Home(){
  const nav = useNavigate();
  const style = { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', color:'#fff', background: 'linear-gradient(135deg,#0f172a 0%, #3b82f6 50%, #8b5cf6 100%)' };
  const card = { background:'rgba(255,255,255,0.08)', padding:24, borderRadius:12, boxShadow:'0 8px 20px rgba(0,0,0,0.2)', textAlign:'center' };
  return (
    <div style={style}>
      <div style={card}>
        <h1 style={{fontSize:38, marginBottom:8}}>Feedback Sentiment</h1>
        
        <div style={{marginTop:16, display:'flex', gap:12, justifyContent:'center'}}>
          <button onClick={()=>nav('/register')} style={{padding:'8px 18px', borderRadius:8, border:'none', cursor:'pointer'}}>Register</button>
          <button onClick={()=>nav('/login')} style={{padding:'8px 18px', borderRadius:8, border:'none', cursor:'pointer'}}>Login</button>
        </div>
      </div>
    </div>
  );
}
