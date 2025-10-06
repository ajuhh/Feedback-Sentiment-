import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { post } from '../api';
export default function Register(){
  const nav = useNavigate();
  const [form,setForm]=useState({name:'',email:'',password:'',confirm_password:'',mobile:''});
  const [err,setErr]=useState('');
  const submit = async (e)=>{
    e.preventDefault(); setErr('');
    const data = await post('/api/register/', form);
    if (data.token){ alert('Registered successfully'); nav('/'); }
    else { setErr(JSON.stringify(data)); }
  };
  return (
    <div style={{padding:20}}>
      <h2>Register</h2>
      <form onSubmit={submit} style={{maxWidth:480}}>
        <div><input required placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
        <div><input required type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
        <div><input required type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></div>
        <div><input required type="password" placeholder="Confirm Password" value={form.confirm_password} onChange={e=>setForm({...form,confirm_password:e.target.value})} /></div>
        <div><input placeholder="Mobile Number" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} /></div>
        <div style={{marginTop:8}}><button type="submit">Register</button></div>
        {err && <div style={{color:'red', marginTop:8}}>{err}</div>}
      </form>
    </div>
  );
}
