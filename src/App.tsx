import React, { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { GamesPage } from './pages/GamesPage';
import { NewsPage } from './pages/NewsPage';
import { TournamentsPage } from './pages/TournamentsPage';
import { OnlineGamesPage, VideosPage } from './pages/VideosAndGamesPage';
import { CommunityPage } from './pages/CommunityPage';
import { DonationPage, PremiumPage, StorePage } from './pages/MonetizationPages';
import {
  AboutPage,
  ContactPage,
  LegalPage,
  LoginProfilePage,
  NotFoundPage,
} from './pages/InfoAndAuthPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { LiveStreamingPage } from './pages/LiveStreamingPage';
import { SocialHubPage } from './pages/SocialHubPage';
import { BRAND_LOGO_URL } from './data/seedData';

function NurPlayZRouter() {
  const { route } = useApp();
  const [booting, setBooting] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1';
  });

  useEffect(() => {
    if (!booting) return;
    const timer = window.setTimeout(() => setBooting(false), 380);
    return () => window.clearTimeout(timer);
  }, [booting]);

  if (booting) {
    return (
      <div className="min-h-screen bg-[#060811] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <img
          src={BRAND_LOGO_URL}
          alt="Nur PlayZ"
          className="w-20 h-20 rounded-full object-cover border-2 border-red-500/80"
        />
        <div className="text-xl font-display font-bold text-white tracking-tight">Nur PlayZ</div>
        <div className="text-xs text-slate-400">Your Gaming Universe. Your Community.</div>
      </div>
    );
  }

  let page: React.ReactNode;
  if (route === '/' || route === '') {
    page = <HomePage />;
  } else if (route === '/live') {
    page = <LiveStreamingPage />;
  } else if (route === '/social') {
    page = <SocialHubPage />;
  } else if (route === '/games') {
    page = <GamesPage />;
  } else if (route.startsWith('/games/')) {
    page = <GamesPage gameSlug={route.slice('/games/'.length)} />;
  } else if (route === '/news') {
    page = <NewsPage />;
  } else if (route.startsWith('/news/')) {
    page = <NewsPage articleSlug={route.slice('/news/'.length)} />;
  } else if (route === '/tournaments') {
    page = <TournamentsPage />;
  } else if (route === '/videos') {
    page = <VideosPage mode="videos" />;
  } else if (route === '/shorts') {
    page = <VideosPage mode="shorts" />;
  } else if (route === '/online-games') {
    page = <OnlineGamesPage />;
  } else if (route === '/community') {
    page = <CommunityPage />;
  } else if (route === '/store') {
    page = <StorePage />;
  } else if (route === '/premium') {
    page = <PremiumPage />;
  } else if (route === '/donate') {
    page = <DonationPage />;
  } else if (route === '/about') {
    page = <AboutPage />;
  } else if (route === '/contact') {
    page = <ContactPage />;
  } else if (route.startsWith('/legal/')) {
    page = <LegalPage slug={route.slice('/legal/'.length)} />;
  } else if (route === '/login' || route === '/profile') {
    page = <LoginProfilePage />;
  } else if (route === '/admin') {
    page = <AdminDashboardPage />;
  } else {
    page = <NotFoundPage />;
  }

  return <Layout>{page}</Layout>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <NurPlayZRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
