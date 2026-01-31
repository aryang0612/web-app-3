'use client';

import React, { useState } from 'react';
import NavigationBar from '../../components/NavigationBar';
import SettingsSidebar from '../../components/settings/SettingsSidebar';
import ProfileCard from '../../components/settings/ProfileCard';
import BillingCard from '../../components/settings/BillingCard';
import NotificationsCard from '../../components/settings/NotificationsCard';
import SecurityCard from '../../components/settings/SecurityCard';
import KeywordsExportsCard from '../../components/settings/KeywordsExportsCard';
import HomeCard from '../../components/settings/HomeCard';
import IntegrationsCard from '../../components/settings/IntegrationsCard';
import ThemeCard from '../../components/settings/ThemeCard';

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('home');

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomeCard />;
      case 'profile':
        return <ProfileCard />;
      case 'appearance':
        return <ThemeCard />;
      case 'security':
        return <SecurityCard />;
      case 'billing':
        return <BillingCard />;
      case 'keywords-exports':
        return <KeywordsExportsCard />;
      case 'notifications':
        return <NotificationsCard />;
      case 'integrations':
        return <IntegrationsCard />;
      default:
        return <HomeCard />;
    }
  };

  return (
    <>
      <NavigationBar activeSection="settings" />
      <div className="container mx-auto py-8 px-4 max-w-7xl">
        <h1 className="text-2xl font-bold mb-6 animate-fade-in-title">Settings</h1>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-1/4 mb-6 md:mb-0 animate-fade-in-sidebar">
            <SettingsSidebar 
              activeSection={activeSection} 
              onSectionChange={setActiveSection} 
            />
          </div>
          
          <div className="w-full md:w-3/4">
            <div key={activeSection} className="animate-fade-in">
              {renderActiveSection()}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in-title {
          from {
            opacity: 0;
            transform: translateY(-15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in-sidebar {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
        
        .animate-fade-in-title {
          animation: fade-in-title 0.5s ease-out forwards;
        }
        
        .animate-fade-in-sidebar {
          animation: fade-in-sidebar 0.6s ease-out 0.1s both;
        }
      `}</style>
    </>
  );
} 