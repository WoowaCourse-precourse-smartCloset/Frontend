import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from "../../footer/Footer";
import { CiBellOn } from "react-icons/ci";
import { FaRegUserCircle } from "react-icons/fa";
import axios from 'axios';
import AlarmModal from '../../component/modal/AlarmModal';

function MyPage() {
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
    const [user, setUser] = useState({ nickname: '', loginId: '', weight: '', height: '' });

    useEffect(() => {
        const nickname = localStorage.getItem('nickname');
        const loginId = localStorage.getItem('loginId');
        const weight = localStorage.getItem('weight');
        const height = localStorage.getItem('height');

        if (nickname && loginId && weight && height) {
            setUser({ nickname, loginId, weight, height });
        }
    }, []);

    // 프로필 이미지 불러오기
    useEffect(() => {
        const fetchProfileImage = async () => {
            const token = localStorage.getItem('token');
            try {
                const response = await axios.get('/api/users/profile-picture', {
                    responseType: 'blob',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                console.log('✅ 프로필 이미지 응답:', response);

                if (response.data) {
                    const imageUrl = URL.createObjectURL(response.data);
                    setProfileImageUrl(imageUrl);
                }
            } catch (error) {
                console.error('❌ 프로필 이미지를 불러오는 중 오류:', error);
            }
        };

        fetchProfileImage();
    }, []);

    const handleEditProfile = () => {
        console.log('➡️ 설정 화면으로 이동');
        navigate('/settings');
    };

    const toggleModal = () => {
        setIsModalOpen((prev) => !prev);
    };

    return (
        <div className="pb-16">
            <div className="bg-white shadow-sm flex items-center justify-between p-4">
                <h1 className="font-tenor text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-transparent bg-clip-text inline-block">
                    코디'ing
                </h1>
                <CiBellOn className="w-8 h-8" onClick={toggleModal} />
            </div>

            <div className="flex items-center border-b border-black w-full p-4 mt-3">
                {profileImageUrl ? (
                    <img
                        src={profileImageUrl}
                        alt="Profile"
                        className="w-16 h-16 rounded-full mr-4 object-cover"
                    />
                ) : (
                    <FaRegUserCircle className="w-16 h-16 mr-4" />
                )}
                <div className="flex flex-col">
                    <p className="font-bold">{user.nickname}</p>
                    <p>{user.height}cm {user.weight}kg</p>
                    <p>{user.loginId}</p>
                </div>
                <button
                    className="ml-auto border border-black rounded-xl p-2 text-sm"
                    onClick={handleEditProfile}
                >
                    설정
                </button>
            </div>

            <AlarmModal isOpen={isModalOpen} onClose={toggleModal} />
            <Footer />
        </div>
    );
}

export default MyPage;