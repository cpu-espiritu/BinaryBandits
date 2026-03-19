import { useState } from 'react'
import {useNavigate} from 'react-router-dom'
import {supabase} from '../lib/supabase';

export default function SignUp() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleSignUp = async () => {
        const {data, error} = await supabase.auth.signUp({
            name: name,
            email: email,
            password: password,
            options: {
                data: {
                    full_name: name,
                }
            }
        })

        if (error) {
            alert(error.message)
        } else {
            // set user id with data. whatever table is called
            // get user needs with data. whatever user id is
            const userId = data.user.id


            navigate('/userProfile')
        }
    }

    return (
        <div>
            <div style={{
                padding: '50px',
                paddingTop: '5px',
                marginTop: '60px',
                border: '1px solid #CCC',
                borderRadius: '20px',
                display: 'flex',
                position: 'relative',
                alignContent: 'center',
                flexDirection: 'column',
                gap: '15px',
                minWidth: '20vw',
                maxWidth: '20vw'
                
            }}>

            <h2>Sign Up</h2>

            <input 
                    type='text'
                    placeholder='Name'
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: '2px solid #ccc'
                    }}
            />

            <input 
                    type='email'
                    placeholder='Email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: '2px solid #ccc'
                    }}
            />

            <input 
                    type='password'
                    placeholder='Password'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: '2px solid #ccc'
                    }}
            />

            {
                <button
                    onClick={handleSignUp}
                    style={{
                        padding: '12px',
                        borderRadius: '8px',
                        background: '#0088ff',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                    }}

                    
                > {'Sign up'} </button>
            }
        </div>
        <div style={{
            color: '#ccc'
        }}>
            Already have an account?
            <button
                style={{
                    background: 'none',
                    marginLeft: '5px',
                    padding: '0',
                    colour: '#fff',
                    textDecoration: 'underline',
                    border: '0px',
                    backgroundColour: 'none',
                    marginTop: '60px'
                }}
                onClick={(e) => {navigate('/logIn')}}
            > Log In</button>
        </div>
    </div>
    )
}