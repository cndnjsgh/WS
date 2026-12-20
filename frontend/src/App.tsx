import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './auth/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import RecommendPage from './pages/RecommendPage';
import PostListPage from './pages/PostListPage';
import PostDetailPage from './pages/PostDetailPage';
import PostFormPage from './pages/PostFormPage';
import SavingsListPage from './pages/SavingsListPage';
import SavingsDetailPage from './pages/SavingsDetailPage';
import InfoListPage from './pages/InfoListPage';
import InfoDetailPage from './pages/InfoDetailPage';
import MyPageLayout from './pages/mypage/MyPageLayout';
import MyInfoPage from './pages/mypage/MyInfoPage';
import MyBookmarksPage from './pages/mypage/MyBookmarksPage';
import MyPostsPage from './pages/mypage/MyPostsPage';
import MyCommentsPage from './pages/mypage/MyCommentsPage';
import MyAccountsPage from './pages/mypage/MyAccountsPage';
import WithdrawPage from './pages/mypage/WithdrawPage';
import NotFoundPage from './pages/NotFoundPage';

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
        <Route path="/info" element={<InfoListPage />} />
        <Route path="/info/:id" element={<InfoDetailPage />} />
        <Route path="/me" element={<ProtectedRoute><MyPageLayout /></ProtectedRoute>}>
          <Route index element={<MyInfoPage />} />
          <Route path="bookmarks" element={<MyBookmarksPage />} />
          <Route path="posts" element={<MyPostsPage />} />
          <Route path="comments" element={<MyCommentsPage />} />
          <Route path="accounts" element={<MyAccountsPage />} />
          <Route path="withdraw" element={<WithdrawPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
