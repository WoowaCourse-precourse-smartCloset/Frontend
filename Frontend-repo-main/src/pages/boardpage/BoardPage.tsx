import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Footer from "../../footer/Footer";
import { CiBellOn, CiSearch, CiSquarePlus } from "react-icons/ci";
import AlarmModal from "../../component/modal/AlarmModal";
import SearchModal from "../../component/modal/SearchModal";
import { FaRegUserCircle } from "react-icons/fa";

// 백엔드 응답 타입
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

const BoardPage: React.FC = () => {
    const [boards, setBoards] = useState<BoardResponse[]>([]);
    const [filteredBoards, setFilteredBoards] = useState<BoardResponse[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasMorePosts, setHasMorePosts] = useState(true);
    const [nextLastId, setNextLastId] = useState<number | null>(null);
    const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
    const [user, setUser] = useState({ nickname: '', loginId: '', weight: '', height: '' });
    const observer = useRef<IntersectionObserver | null>(null);

    const navigate = useNavigate();

    const toggleModal = () => {
        setIsModalOpen(!isModalOpen);
    };

    const toggleSearchModal = () => {
        setIsSearchModalOpen(!isSearchModalOpen);
    };

    useEffect(() => {
        const nickname = localStorage.getItem('nickname');
        const loginId = localStorage.getItem('loginId');
        const weight = localStorage.getItem('weight');
        const height = localStorage.getItem('height');
        const storedProfileImageUrl = localStorage.getItem('profile_image');

        if (nickname && loginId && weight && height) {
            setUser({ nickname, loginId, weight, height });
        }
        if (storedProfileImageUrl) {
            setProfileImageUrl(storedProfileImageUrl);
        }
    }, []);

    // 첫 페이지 로드
    const fetchPosts = async () => {
        try {
            const response = await axios.get<ApiResponse<BoardListResponse>>(
                `${BASE_URL}/api/v1/boards`,
                {
                    params: { size: 10 },
                    withCredentials: true
                }
            );
            
            console.log('API Response:', response.data);
            const { boards, hasNext, nextLastId } = response.data.data;
            
            setBoards(boards);
            setFilteredBoards(boards);
            setHasMorePosts(hasNext);
            setNextLastId(nextLastId);
        } catch (error) {
            console.error('게시글 로드 실패:', error);
        }
    };

    // 무한 스크롤 - 다음 페이지 로드
    const fetchMorePosts = async () => {
        if (isLoadingMore || !hasMorePosts || nextLastId === null) return;
        
        setIsLoadingMore(true);

        try {
            const response = await axios.get<ApiResponse<BoardListResponse>>(
                `${BASE_URL}/api/v1/boards`,
                {
                    params: {
                        lastId: nextLastId,
                        size: 10
                    },
                    withCredentials: true
                }
            );

            const { boards: newBoards, hasNext, nextLastId: newNextLastId } = response.data.data;

            setBoards(prev => [...prev, ...newBoards]);
            setFilteredBoards(prev => [...prev, ...newBoards]);
            setHasMorePosts(hasNext);
            setNextLastId(newNextLastId);
        } catch (error) {
            console.error('추가 게시글 로드 실패:', error);
        } finally {
            setIsLoadingMore(false);
        }
    };

    // 프로필 이미지 로드
    useEffect(() => {
        const fetchProfileImage = async () => {
            try {
                const response = await axios.get(`${BASE_URL}/api/users/profile-picture`, {
                    responseType: 'blob',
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

        fetchProfileImage();
    }, []);

    // 첫 로드
    useEffect(() => {
        fetchPosts();
    }, []);

    // Intersection Observer
    useEffect(() => {
        if (isLoadingMore || !hasMorePosts) return;

        const options = {
            root: null,
            rootMargin: '100px',
            threshold: 0.1
        };

        const callback = (entries: IntersectionObserverEntry[]) => {
            if (entries[0].isIntersecting) {
                fetchMorePosts();
            }
        };

        observer.current = new IntersectionObserver(callback, options);
        const target = document.querySelector('#load-more-trigger');
        
        if (target && observer.current) {
            observer.current.observe(target);
        }

        return () => {
            if (observer.current) {
                observer.current.disconnect();
            }
        };
    }, [isLoadingMore, hasMorePosts, nextLastId]);

    // 검색 (클라이언트 사이드)
    const handleSearchTitle = () => {
        if (!searchTerm.trim()) {
            setFilteredBoards(boards);
        } else {
            const filtered = boards.filter(board =>
                board.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                board.content.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredBoards(filtered);
        }
    };

    // 검색어 변경 시 자동 필터링
    useEffect(() => {
        handleSearchTitle();
    }, [searchTerm, boards]);

    // 날씨 이모지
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

    return (
        <div className="min-h-screen">
            <header className="bg-white shadow-sm p-4">
                <h1 className="font-tenor text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-transparent bg-clip-text inline-block">
                    코디'ing
                </h1>
                <div className="relative flex justify-end items-center -mt-8 p-1">
                    <CiSearch className="w-8 h-8 cursor-pointer mr-2" onClick={toggleSearchModal}/>
                    <CiSquarePlus onClick={() => navigate('/write')} className="font-bold w-8 h-8 cursor-pointer mr-2"/>
                    <CiBellOn className="w-8 h-8 cursor-pointer" onClick={toggleModal}/>
                </div>
            </header>

            <main className="container mx-auto p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
                    {filteredBoards.map((board) => (
                        <div 
                            key={board.boardId} 
                            className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer"
                            onClick={() => navigate(`/post/${board.boardId}`)}
                        >
                            {board.imageUrl && (
                                <img 
                                    src={board.imageUrl} 
                                    alt={board.title} 
                                    className="w-full h-48 object-cover"
                                />
                            )}
                            <div className="p-4">
                                <div className="flex items-center">
                                    {profileImageUrl ? (
                                        <img 
                                            src={profileImageUrl} 
                                            alt="Profile" 
                                            className="w-8 h-8 rounded-full mr-4 object-cover" 
                                        />
                                    ) : (
                                        <FaRegUserCircle className="w-8 h-8 mr-4" />
                                    )}
                                    <h3 className="text-xl font-bold">{board.nickname || 'Anonymous'}</h3>
                                </div>
                                <h3 className="text-xl font-bold mt-2">{board.title}</h3>
                                <p className="text-gray-600 mt-2 ml-1 line-clamp-2">{board.content}</p>
                                
                                {/* 태그 */}
                                {board.tags && board.tags.length > 0 && (
                                    <div className="flex gap-2 mt-2 flex-wrap">
                                        {board.tags.map((tag, index) => (
                                            <span 
                                                key={index} 
                                                className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                
                                {/* 날씨 및 날짜 */}
                                <div className="flex justify-between items-center mt-4">
                                    <span className="text-xl">{getWeatherEmoji(board.weather)}</span>
                                    <span className="text-gray-400 text-sm">
                                        {new Date(board.createdAt).toLocaleDateString('ko-KR')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 로딩 */}
                {isLoadingMore && (
                    <div className="flex justify-center my-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
                    </div>
                )}

                {/* 더 이상 없음 */}
                {!hasMorePosts && boards.length > 0 && (
                    <div className="text-center my-8 text-gray-500">
                        더 이상 게시글이 없습니다. 🎉
                    </div>
                )}

                {/* 빈 상태 */}
                {boards.length === 0 && !isLoadingMore && (
                    <div className="flex flex-col items-center justify-center my-16">
                        <div className="text-6xl mb-4">📝</div>
                        <div className="text-xl text-gray-600 mb-2">게시글이 없습니다</div>
                        <div className="text-gray-400">첫 게시글을 작성해보세요!</div>
                    </div>
                )}

                {/* 스크롤 감지 */}
                {hasMorePosts && <div id="load-more-trigger" style={{height: '20px'}}></div>}
            </main>

            <AlarmModal isOpen={isModalOpen} onClose={toggleModal}/>
            <SearchModal 
                isOpen={isSearchModalOpen} 
                onClose={toggleSearchModal} 
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm} 
                handleSearchTitle={handleSearchTitle}
            />
            <Footer/>
        </div>
    );
};

export default BoardPage;