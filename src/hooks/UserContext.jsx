import { createContext, useState } from "react";
import {api} from '../api/client'

export const UserContext = createContext(null)


export function UserProvider({children}) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [user, setUser]  = useState(null)
    const [access, setAccess] = useState('')
    const [refresh, setRefresh] = useState('')
    

    const login = (cridentials) => {
        setLoading(true)
        try {
            const response = apiFetch.post('auth/token', {
                cridentials
            })

            console.log(response.data);
            setAccess(response.access)
            setRefresh(response.refresh)
            localStorage.setItem({"access": JSON.stringify(access), "refresh": JSON.stringify(refresh)})
            
            const me = apiFetch.get('api/me')

            setUser(me.data)
            console.log(me.data)

        } catch (error) {
            setError(error)
        }finally{
            setLoading(false)
        }
    }

    return <UserContext.Provider value={{user, login}}>
        {children}
    </UserContext.Provider>

    
}