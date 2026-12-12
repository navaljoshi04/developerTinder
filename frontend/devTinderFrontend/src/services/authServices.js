
const USER_SERVICE_URL = import.meta.env.VITE_USER_SERVICE_URL || "http://localhost:3000";

export async function loginUser({email, password}) {
    const response = await fetch(`${USER_SERVICE_URL}/api/v1/auth/login`,{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        credentials:"include",
        body:JSON.stringify({
            emailId:email.trim(),
            password
        }),
    });

    const data = await response.json().catch(()=>({}));
    if(!response.ok){
        throw new Error(data?.message || "Invalid email or password.");
    }
    const token = data?.token || data?.data?.token;
    if(token){
        localStorage.setItem("token",token);
    }
    return data; 
};


export async function signupUser(payload){
     const response = await fetch(`${USER_SERVICE_URL}/api/v1/auth/signup`,{
         method: "POST",
         headers:{
            "Content-Type":"application/json"
         },
         credentials:'include',
         body:JSON.stringify(payload)
     });

     const data = await response.json().catch(()=>({}));
     if(!response.ok){
        throw new Error(data?.message || "Could not create account.");
     };
     return data; 
}


export async function logoutUser() {
  const res = await fetch(`${USER_SERVICE_URL}/api/v1/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to log out");
  }

  return res.json();
}