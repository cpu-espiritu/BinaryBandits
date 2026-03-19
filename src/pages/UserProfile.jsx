import React, {useState, useEffect} from "react";
import {supabase} from '../lib/supabase';
import {useNavigate} from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext';

// toggle button for user needs
function ToggleButton({name, userNeed, setUserNeed}) {

    const handleClick = () => {
        setUserNeed(!userNeed);
    }
    
    return (
    <div style={{
        borderTop: '1px solid #ccc',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: '6px',
        paddingBottom: '6px'

    }}>
        <div>{name}</div>
        <div 
            onClick={handleClick}
            style={{
                width: '35px',
                height: '20px',
                background: userNeed? '#10AAFF' : '#ccc',
                borderRadius: '20px',
                cursor: 'pointer',
                transition: 'background 0.3s',
                padding: '2px',
            }}>
            
            <div
            style={{
                width: '16px',
                height: '16px',
                background: '#EEE',
                borderRadius: '20px',
                transform: `translateX(${userNeed ? 15 : 0}px`,
                transition: 'transform 0.3s'
            }}>
                
            </div>
        </div>
    </div>
    )
}

export default function UserProfile() {
    // for navigating to other pages
    const navigate = useNavigate()
    // authorisation 
    const {user, signOut} = useAuth()
    // user profile states
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [createdAt, setCreatedAt] = useState(false);
    const [liftAccess, setLiftAccess] = useState(false);
    const [rampAccess, setRampAccess] = useState(false);
    const [widePaths, setWidePaths] = useState(false);
    const [highNoise, setHighNoise] = useState(false);
    const [tactilePaving, setTactilePaving] = useState(false);
    const [highContrast, setHighContrast] = useState(false);
    const [textToSpeech, setTextToSpeech] = useState(false);
    const [avoidCrowds, setAvoidCrowds] = useState(false);

    // 
    useEffect(() => {
        // check if there is an active session
        if (user) {
            if (user.user_metadata?.full_name) {
                setName(user.user_metadata.full_name)
            }

            getUserNeeds(user.id)
        } else {
            // shouldn't need to do anything here because of protected route
        }
        
    }, [user]) // [] means runs once when component loads

    // fetch from supabase
    const getUserNeeds = async (userIdToFetch) => {

         if (!userIdToFetch) {
             console.error("user id error")
             return
         }

         const {data, error} = await supabase
             .from('accessibility_preferences') 
             .select('*')
             .eq('user_id', userIdToFetch)
             .maybeSingle()
             
        if (error) {
            console.error("error!", error)
            return
        }

        if (data) {
             setEmail(data.email)
             setCreatedAt(data.created_at)  
             setLiftAccess(data.lift_access)
             setRampAccess(data.ramp_access)
             setWidePaths(data.wide_paths)
             setHighNoise(data.high_noise)
             setTactilePaving(data.tactile_paving)
             setHighContrast(data.high_contrast)
             setTextToSpeech(data.text_to_speech)
             setAvoidCrowds(data.crowded_areas)
        }
    }

    const setUserNeeds = async () => {
        if (!user) return;

        const {data, error} = await supabase
            .from('accessibility_preferences')
            .upsert({
                user_id: user.id,
                lift_access: liftAccess,
                ramp_access: rampAccess,
                wide_paths: widePaths,
                high_noise: highNoise,
                tactile_paving: tactilePaving,
                high_contrast: highContrast,
                text_to_speech: textToSpeech,
                crowded_areas: avoidCrowds
            }, { onConflict: 'user_id' })
            .select()

        if (error) {
            console.error("error!", error)
        } else {
            alert("User needs updated")
        }
    }


    const handleSignOut = async () => { 
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error("Error signing out: ",error.message)

        } else {
            navigate('/login')
        }
    }

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
            height: '100%',
            padding: '20px'
        }}>
            <div style={{
                padding: '40px',
                border: '1px solid #CCC',
                borderRadius: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '15px',
                width: '100%',
                maxWidth: '400px',
                backgroundColor: '#fff',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
                <h2 style={{textAlign: 'center', margin: 0}}>User Profile</h2>
                <h4 style={{textAlign: 'center', margin: 0, fontWeight: 'normal'}}>Welcome {name}!</h4>
                
                <h5 style={{margin: 0, marginTop: '10px', textAlign: 'center'}}>Accessibility Preferences</h5> 
            
            <div style={{display: 'flex', flexDirection: 'column', gap: '0'}}>
                <ToggleButton name={"Lift access"} userNeed={liftAccess} setUserNeed={setLiftAccess}/>
                <ToggleButton name={"Ramp access"}userNeed={rampAccess} setUserNeed={setRampAccess}/>
                <ToggleButton name={"Wide path"} userNeed={widePaths} setUserNeed={setWidePaths}/>
                <ToggleButton name={"Tactile paving"} userNeed={tactilePaving} setUserNeed={setTactilePaving}/>
                <ToggleButton name={"Automatic doors"} userNeed={highNoise} setUserNeed={setHighNoise}/>
                <ToggleButton name={"High contrast"} userNeed={highContrast} setUserNeed={setHighContrast}/>
                <ToggleButton name={"Text to speech"} userNeed={textToSpeech} setUserNeed={setTextToSpeech}/>
                <ToggleButton name={"Avoid crowds"} userNeed={avoidCrowds} setUserNeed={setAvoidCrowds}/>
            </div>


            <button 
                onClick={setUserNeeds}
                style={{
                    padding: '12px',
                    borderRadius: '8px',
                    background: '#0088ff',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    marginTop: '10px',
                    fontWeight: 'bold',
                    fontSize: '1em'
                }}
            >Save preferences</button>
        </div>
    </div>)
}