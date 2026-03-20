import React, { useState } from 'react';
import {
  Nav, NavContainer, NavLogo, MobileIconButton,
  NavMenu, NavItem, NavLinkStyled, SignOutButton
} from './navbarElements';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();

  const toggle = () => setIsOpen(o => !o);
  const closeMenu = () => setIsOpen(false);

  

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
    } catch (e) {
      // console.error('Supabase signOut error:', e);
    } finally {
      navigate('/', { replace: true });
    }
  };

  return (
    <Nav role="navigation" aria-label="Primary">
      <NavContainer>
        <NavLogo to="/report" onClick={closeMenu}></NavLogo>

        <MobileIconButton onClick={toggle} aria-expanded={isOpen}>
          <span aria-hidden="true">{isOpen ? '✕' : '☰'}</span>
        </MobileIconButton>

        <NavMenu data-open={isOpen}>
          <NavItem>
            <NavLinkStyled to="/map" onClick={closeMenu}>Map</NavLinkStyled>
          </NavItem>
          <NavItem> 
            <NavLinkStyled to="/userProfile" onClick={closeMenu}>User Profile</NavLinkStyled>
          </NavItem>
          <NavItem>                       
            <NavLinkStyled to="/report" onClick={closeMenu}>Reports</NavLinkStyled>
          </NavItem>
          <NavItem>
            <NavLinkStyled to="/moderation" onClick={closeMenu}>Moderation</NavLinkStyled>
          </NavItem>
          <NavItem>
            <NavLinkStyled to="/notification" onClick={closeMenu}>Notification</NavLinkStyled>
          </NavItem>
          <NavItem>
            <SignOutButton onClick={handleLogout}>Log Out</SignOutButton>
          </NavItem>
        </NavMenu>
      </NavContainer>
    </Nav>
  );
}