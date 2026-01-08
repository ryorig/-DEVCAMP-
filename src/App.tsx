import { useState } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import AuthForm from "./components/AuthForm";
import NavigationBar from "./components/NavigationBar";
import MoyaBoard from "./components/MoyaBoard";
import ProfilePage from "./components/ProfilePage";
import MapPage from "./components/MapPage";

type Page = 'moya' | 'profile' | 'map';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('moya');

  const handlePageChange = (page: Page) => {
    setCurrentPage(page);
  };

  const handleBackToMoya = () => {
    setCurrentPage('moya');
  };

  // ローディング中
  if (loading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>読み込み中...</p>
        </div>
      </div>
    );
  }

  // 認証されていない場合
  if (!user) {
    return (
      <div className="app">
        <AuthForm />
      </div>
    );
  }

  // 認証済みの場合
  const username = user.user_metadata?.username || user.email || 'ユーザー';

  return (
    <div className="app">
      <NavigationBar
        currentPage={currentPage}
        onNavigateToProfile={() => handlePageChange('profile')}
        onNavigateToMap={() => handlePageChange('map')}
        onNavigateToMoya={() => handlePageChange('moya')}
      />
      
      <div className="app-content">
        {currentPage === 'moya' && (
          <MoyaBoard 
            username={username} 
            onNavigateToProfile={() => handlePageChange('profile')}
            onNavigateToMap={() => handlePageChange('map')}
          />
        )}
        {currentPage === 'profile' && (
          <ProfilePage 
            username={username} 
            onBack={handleBackToMoya}
          />
        )}
        {currentPage === 'map' && (
          <MapPage 
            username={username} 
            onBack={handleBackToMoya}
          />
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}