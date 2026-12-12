

const PROFILE_SERVICE_URL = import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:3000';

export async function updateUserProfile(payload){
    const response = await fetch(`${PROFILE_SERVICE_URL}/api/v1/profile/update`,{
        method:"POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
    });
    const data = await response.json().catch(()=>({}));
    if(!response.ok){
            throw new Error(data?.message || "Could not process action.");
    }
    return data; 
}