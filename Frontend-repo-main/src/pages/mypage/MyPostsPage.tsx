import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Footer from "../../footer/Footer";
import { FaArrowLeft, FaRegUserCircle } from "react-icons/fa";

interface BoardResponse {
    boardId: number;
    title: string;
    content: string;
    weather: string;
    imageUrl: string | null;
    tags: string[] | null;
    userId: number;
    nickname: string;
    createdAt: string;
    updatedAt: string;
}

interface BoardListResponse {
    boards: BoardResponse[];
    hasNext: boolean;
    nextLastId: number | null;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const BASE_URL = 'http://localhost:8080';

const MyPostsPage: React.FC = () => {
    const [myPosts, setMyPosts] = useState<BoardResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchMyPosts();
        fetchProfileImage();
    }, []);

    const fetchMyPosts = async () => {
        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');

            console.log('🔍 내 글 조회 시작');

            // 🔹 새로운 엔드포인트 사용: /api/v1/boards/my
            const response = await axios.get<ApiResponse<BoardListResponse>>(
                `${BASE_URL}/api/v1/boards/my`,
                {
                    params: { size: 100 },
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                    withCredentials: true
                }
            );

            const { boards } = response.data.data;
            
            console.log('✅ 내가 쓴 글 수:', boards.length);
            console.log('✅ 내가 쓴 글 데이터:', boards);
            
            setMyPosts(boards);
        } catch (error) {
            console.error('❌ 내 게시글 로드 실패:', error);
            alert('내 게시글을 불러오는데 실패했습니다.');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchProfileImage = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${BASE_URL}/api/users/profile-picture`, {
                responseType: 'blob',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                withCredentials: true
            });

            if (response.data) {
                const imageUrl = URL.createObjectURL(response.data);
                setProfileImageUrl(imageUrl);
            }
        } catch (error) {
            console.error('프로필 이미지 로드 실패:', error);
        }
    };

    // 게시글 삭제
    const handleDelete = async (boardId: number, e: React.MouseEvent) => {
        e.stopPropagation(); // 카드 클릭 이벤트 방지
        
        if (!window.confirm('정말 이 게시글을 삭제하시겠습니까?')) return;

        try {
            await axios.delete(`${BASE_URL}/api/v1/boards/${boardId}`, {
                withCredentials: true
            });
            
            alert('게시글이 삭제되었습니다.');
            
            // 목록에서 삭제된 게시글 제거
            setMyPosts(prevPosts => prevPosts.filter(post => post.boardId !== boardId));
        } catch (error: any) {
            console.error('게시글 삭제 실패:', error);
            alert(error.response?.data?.message || '게시글 삭제에 실패했습니다.');
        }
    };

    // 게시글 수정
    const handleEdit = (boardId: number, e: React.MouseEvent) => {
        e.stopPropagation(); // 카드 클릭 이벤트 방지
        navigate(`/edit/${boardId}`);
    };

    const getWeatherEmoji = (weather: string) => {
        const weatherMap: { [key: string]: string } = {
            'SUNNY': '☀️',
            'CLOUDY': '☁️',
            'RAINY': '🌧️',
            'SNOWY': '❄️',
            'WINDY': '💨'
        };
        return weatherMap[weather] || '🌈';
    };

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <div className="min-h-screen pb-20">
            <header className="bg-white shadow-sm p-4 flex items-center">
                <FaArrowLeft 
                    onClick={handleBack} 
                    className="w-6 h-6 cursor-pointer mr-4"
                />
                <h1 className="text-xl font-bold">내가 쓴 글</h1>
            </header>

            <main className="container mx-auto p-4">
                {isLoading ? (
                    <div className="flex justify-center items-center my-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
                    </div>
                ) : myPosts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                        {myPosts.map((post) => (
                            <div 
                                key={post.boardId} 
                                className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer relative"
                                onClick={() => navigate(`/post/${post.boardId}`)}
                            >
                                {post.imageUrl && (
                                    <img 
                                        src={post.imageUrl} 
                                        alt={post.title} 
                                        className="w-full h-48 object-cover"
                                    />
                                )}
                                <div className="p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center">
                                            {profileImageUrl ? (
                                                <img 
                                                    src={profileImageUrl} 
                                                    alt="Profile" 
                                                    className="w-8 h-8 rounded-full mr-3 object-cover" 
                                                />
                                            ) : (
                                                <FaRegUserCircle className="w-8 h-8 mr-3" />
                                            )}
                                            <h3 className="text-lg font-bold">{post.nickname}</h3>
                                        </div>
                                        
                                        {/* 수정/삭제 버튼 */}
                                        <div className="flex gap-2">
                                            <button
                                                onClick={(e) => handleEdit(post.boardId, e)}
                                                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                            >
                                                수정
                                            </button>
                                            <button
                                                onClick={(e) => handleDelete(post.boardId, e)}
                                                className="text-sm text-red-600 hover:text-red-800 font-medium"
                                            >
                                                삭제
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <h3 className="text-xl font-bold mt-2">{post.title}</h3>
                                    <p className="text-gray-600 mt-2 ml-1 line-clamp-2">{post.content}</p>
                                    
                                    {post.tags && post.tags.length > 0 && (
                                        <div className="flex gap-2 mt-2 flex-wrap">
                                            {post.tags.map((tag, index) => (
                                                <span 
                                                    key={index} 
                                                    className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full"
                                                >
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    
                                    <div className="flex justify-between items-center mt-4">
                                        <span className="text-xl">{getWeatherEmoji(post.weather)}</span>
                                        <span className="text-gray-400 text-sm">
                                            {new Date(post.createdAt).toLocaleDateString('ko-KR')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center my-16">
                        <div className="text-6xl mb-4">📝</div>
                        <div className="text-xl text-gray-600 mb-2">작성한 게시글이 없습니다</div>
                        <div className="text-gray-400">첫 게시글을 작성해보세요!</div>
                        <button
                            onClick={() => navigate('/write')}
                            className="mt-6 bg-black text-white px-6 py-3 rounded-lg"
                        >
                            게시글 작성하기
                        </button>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default MyPostsPage;