import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './auth/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import PostListPage from './pages/PostListPage';
import PostDetailPage from './pages/PostDetailPage';
import PostFormPage from './pages/PostFormPage';
import SavingsListPage from './pages/SavingsListPage';
import SavingsDetailPage from './pages/SavingsDetailPage';
import MyBookmarksPage from './pages/MyBookmarksPage';
import RecommendPage from './pages/RecommendPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/recommend" element={<RecommendPage />} />
        <Route path="/posts" element={<PostListPage />} />
        <Route path="/posts/new" element={<ProtectedRoute><PostFormPage /></ProtectedRoute>} />
        <Route path="/posts/:id" element={<PostDetailPage />} />
        <Route path="/posts/:id/edit" element={<ProtectedRoute><PostFormPage /></ProtectedRoute>} />
        <Route path="/savings" element={<SavingsListPage />} />
        <Route path="/savings/:id" element={<SavingsDetailPage />} />
        <Route path="/me/bookmarks" element={<ProtectedRoute><MyBookmarksPage /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}
