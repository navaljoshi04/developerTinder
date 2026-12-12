import { createContext,useCallback, useEffect, useMemo, useState, useContext } from "react";
import { loginUser, logoutUser, signupUser } from "../services/authServices";

const AUTH_STORAGE_KEY = "dt_user";
export const AuthContext = createContext(null);

function readStoredUser(){
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        return raw? JSON.parse(raw): null;
    } catch (error) {
        return null; 
    }
}

export function AuthProvider({children}){
    const [user, setUser] = useState(()=>readStoredUser());
    const [authLoading, setAuthLoading] = useState(false);
    useEffect(()=>{
        try {
            if(user){
                localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
            }else{
                localStorage.removeItem(AUTH_STORAGE_KEY);
            }
        } catch (error) {
           console.log("error while getting the user:",error)
        }
    },[user]);

    const login = useCallback(async (credentials)=>{
         setAuthLoading(true);
         try {
            const data = await loginUser(credentials);
            console.log("login data",data);
            const loggedinUser = data?.user || data?.data?.user || null; 
            setUser(loggedinUser);
            return data; 
         } finally{
             setAuthLoading(false);
         }
    },[]);


    const signup = useCallback(async (payload)=>{
        setAuthLoading(true);
        try {
            const data = await signupUser(payload);
            const createdUser = data?.user || data?.data?.user || null; 
            setUser(createdUser);
            return data; 
        } finally{
            setAuthLoading(false);
        }
    },[]);


    const logout = useCallback(async () => {
  try {
    await logoutUser();
  } catch (err) {
    console.error("Logout API failed:", err);
  } finally {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}, []);

    const value = useMemo(
        ()=>(
        {
        user,
        isAuthenticated :Boolean(user),
        authLoading,
        login,
        signup,
        logout,
        setUser
    }
        ),[user, authLoading, login, signup, logout]);
        console.log("value aai context m :",value);
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
};

