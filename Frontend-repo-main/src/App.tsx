import React, { useEffect, useState } from 'react';
import './index.css';
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Login from "./membership/login/Login";
import SignUp from "./membership/signup/SignUp";
import HomePage from "./pages/homepage/Homepage";
import BoardPage from "./pages/boardpage/BoardPage";
import MyPage from "./pages/mypage/MyPage";
import Logo from "./startlogo/start_logo";
import WritePage from "./pages/boardpage/WritePage";
import WriteDetailPage from "./pages/boardpage/WriteDetailPage";
import InformChange from "./pages/mypage/informchange/InformChange";
import EditPostPage from "./pages/boardpage/EditPostPage";
import MyPostsPage from "./pages/mypage/MyPostsPage";
import SettingsPage from "./pages/mypage/SettingsPage";

function App() {
    const [showLogo, setShowLogo] = useState(true);

    useEffect(() => {
        console.log('⏱️ 로고 타이머 시작');
        const timer = setTimeout(() => {
            console.log('✅ 로고 숨기고 로그인 화면으로 전환');
            setShowLogo(false);
        }, 3000);

        return () => {
            console.log('🧹 로고 타이머 정리');
            clearTimeout(timer);
        };
    }, []);

    return (
        <Router>
            <Routes>
                <Route path="/" element={showLogo ? <Logo /> : <Login />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/board" element={<BoardPage />} />
                <Route path="/mypage" element={<MyPage />} />
                <Route path="/my-posts" element={<MyPostsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/write" element={<WritePage />} />
                <Route path="/post/:boardId" element={<WriteDetailPage />} />
                <Route path="/edit/:postId" element={<EditPostPage />}/>
                <Route path="/inform" element={<InformChange/>}/>
            </Routes>
        </Router>
    );
}

export default App;
