// export async function post(url, data, token){ 
//   const res = await fetch(url, { method:'POST', headers: {'Content-Type':'application/json', ...(token?{'Authorization':'Token '+token}:{}) }, body: JSON.stringify(data)});
//   return res.json();
// }
// export async function get(url, token){
//   const res = await fetch(url, { headers: {...(token?{'Authorization':'Token '+token}:{})} });
//   return res.json();
// }
// api.js
export async function post(url, data, token) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': 'Token ' + token } : {})
      },
      body: JSON.stringify(data)
    });

    // Read response as text first
    const text = await res.text();

    // Try parsing JSON safely
    let json;
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      // If not valid JSON, return as error
      return { detail: text || 'Server returned invalid response' };
    }

    // Handle non-200 responses
    if (!res.ok) {
      return { detail: json.detail || json.error || 'Request failed' };
    }

    return json;
  } catch (err) {
    console.error('POST API error:', err);
    return { detail: 'Network or server error' };
  }
}

export async function get(url, token) {
  try {
    const res = await fetch(url, {
      headers: {
        ...(token ? { 'Authorization': 'Token ' + token } : {})
      }
    });

    // Read response as text first
    const text = await res.text();

    // Try parsing JSON safely
    let json;
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      return { detail: text || 'Server returned invalid response' };
    }

    // Handle non-200 responses
    if (!res.ok) {
      return { detail: json.detail || json.error || 'Request failed' };
    }

    return json;
  } catch (err) {
    console.error('GET API error:', err);
    return { detail: 'Network or server error' };
  }
}
