import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';
import WithDraw from './WithDraw';

const BASE_URL = 'http://localhost:8080';

function SettingsPage() {
    const navigate = useNavigate();
    const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);

    const handleBack = () => {
        navigate(-1);
    };

    const handleLogout = () => {
        // 로컬 스토리지 클리어
        localStorage.clear();
        
        console.log('✅ 로그아웃 완료');
        alert('로그아웃되었습니다.');
        
        // 로그인 페이지로 이동
        navigate('/');
    };

    const handleWithdrawClick = () => {
        setIsWithdrawModalOpen(true);
    };

    const handleWithdrawConfirm = async () => {
        try {
            await axios.delete(`${BASE_URL}/api/v1/users/withdraw`, {
                withCredentials: true  // Authorization 헤더 제거
            });
    
            console.log('✅ 회원탈퇴 성공');
            alert('회원탈퇴가 완료되었습니다.');
            
            localStorage.clear();
            navigate('/');
        } catch (error: any) {
            console.error('❌ 회원탈퇴 실패:', error);
            if (error.response) {
                alert(`회원탈퇴에 실패했습니다: ${error.response.data.message || '다시 시도해주세요.'}`);
            } else {
                alert('회원탈퇴에 실패했습니다. 다시 시도해주세요.');
            }
        } finally {
            setIsWithdrawModalOpen(false);
        }
    };

    const handleWithdrawCancel = () => {
        setIsWithdrawModalOpen(false);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm p-4 flex items-center">
                <FaArrowLeft 
                    onClick={handleBack} 
                    className="w-6 h-6 cursor-pointer mr-4"
                />
                <h1 className="text-xl font-bold">설정</h1>
            </header>

            <main className="container mx-auto p-4 mt-4">
                <div className="bg-white rounded-lg shadow-sm">
                    {/* 로그아웃 */}
                    <button
                        onClick={handleLogout}
                        className="w-full text-left p-4 border-b hover:bg-gray-50 transition-colors"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-lg">로그아웃</span>
                            <svg 
                                className="w-5 h-5 text-gray-400" 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                            >
                                <path 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                    strokeWidth={2} 
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                                />
                            </svg>
                        </div>
                    </button>

                    {/* 회원탈퇴 */}
                    <button
                        onClick={handleWithdrawClick}
                        className="w-full text-left p-4 hover:bg-gray-50 transition-colors"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-lg text-red-500">회원탈퇴</span>
                            <svg 
                                className="w-5 h-5 text-gray-400" 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                            >
                                <path 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                    strokeWidth={2} 
                                    d="M9 5l7 7-7 7" 
                                />
                            </svg>
                        </div>
                    </button>
                </div>

                {/* 주의사항 안내 */}
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h3 className="font-bold text-yellow-800 mb-2">⚠️ 주의사항</h3>
                    <ul className="text-sm text-yellow-700 space-y-1">
                        <li>• 로그아웃 시 다시 로그인할 수 있습니다.</li>
                        <li>• 회원탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다.</li>
                        <li>• 작성한 게시글과 댓글도 함께 삭제됩니다.</li>
                    </ul>
                </div>
            </main>

            <WithDraw 
                isOpen={isWithdrawModalOpen}
                onClose={handleWithdrawCancel}
                onConfirm={handleWithdrawConfirm}
            />
        </div>
    );
}

export default SettingsPage;
