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
                padding: '5px',
            }}>
            
            <div
            style={{
                width: '20px',
                height: '20px',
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
        <div>
            <div>
                <h3>User Profile</h3>   
                <h5>Accessibility Preferences</h5> 
                <h5>Welcome {name}!</h5>
            
            <div>
                <ToggleButton name={"Lift access"} userNeed={liftAccess} setUserNeed={setLiftAccess}/>
            </div>

            <div> 
                <ToggleButton name={"Ramp access"}userNeed={rampAccess} setUserNeed={setRampAccess}/>
            </div>

            <div>
                <ToggleButton name={"Wide path"} userNeed={widePaths} setUserNeed={setWidePaths}/>
            </div>

            <div>
                <ToggleButton name={"Tactile paving"} userNeed={tactilePaving} setUserNeed={setTactilePaving}/>
            </div>

            <div>
                <ToggleButton name={"Automatic doors"} userNeed={highNoise} setUserNeed={setHighNoise}/>
            </div>

            <div>
                <ToggleButton name={"High contrast"} userNeed={highContrast} setUserNeed={setHighContrast}/>
            </div>

            <div>
                <ToggleButton name={"Text to speech"} userNeed={textToSpeech} setUserNeed={setTextToSpeech}/>
            </div>
            <div>
                <ToggleButton name={"Avoid crowds"} userNeed={avoidCrowds} setUserNeed={setAvoidCrowds}/>
            </div>


            <button onClick={setUserNeeds}>Save preferences</button>
            <button onClick={async () => {
                // use sign out from AuthContext
                await signOut()
                navigate('/logIn')
            }}>Log out</button>
            
            </div>
        </div>
    )
}