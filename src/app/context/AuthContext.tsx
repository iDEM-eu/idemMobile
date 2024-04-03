import React,{createContext,useContext,useEffect,useState} from 'react';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

interface AuthProps {
    authState?: {token:string | null;authenticated:boolean | null};
   // onRegister?:(email:string,password:string) => Promise<any>;
    onLogin?:(email:string,password:string) => Promise<any>;
    onLogout?: () => Promise<any>;
}

const TOKEN_KEY = 'capito-token';
//'https://auth.capito.eu/oauth/token';
export const API_URL = 'https://api.capito.ai/';
const AuthContext = createContext<AuthProps>({

});
export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({children} : any) =>{
    const [authState,setAuthState] = useState<{
        token:string | null;
        authenticated:boolean | null;
    }>({
        token :null,
        authenticated:null,
    });

    useEffect(() => {
        const loadToken = async () => {
            const token = await SecureStore.getItemAsync(TOKEN_KEY);
            console.log("stored",token);
            if(token){
                setAuthState({
                    token:token,
                    authenticated:true
            });
        
            }
        }
        loadToken();
    },[]);
    const login = async (email:string,password :string) =>{
try{
    const result = await axios.post('https://auth.capito.eu/oauth/token',{email,password});
    console.log(" AuthContext.tsx login result : " + result);
    setAuthState({
            token:result.data.token,
            authenticated:true
    });
    axios.defaults.headers.common['Authorization'] = `Bearer $(result.data.token)`
    await SecureStore.setItemAsync(TOKEN_KEY,result.data.token);
    return result
}catch(e){
    return{error:true,msg:(e as any).response.data.msg}
}
    };
    const value = {

        onLogin:login,
        authState
    };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
};