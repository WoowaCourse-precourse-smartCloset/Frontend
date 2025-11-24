import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';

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

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const BASE_URL = 'http://localhost:8080';

const WritePage: React.FC = () => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [weather, setWeather] = useState<string>('SUNNY');
    const [tags, setTags] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    const handlePostSubmit = async () => {
        // 유효성 검사
        if (!title.trim()) {
            alert('제목을 입력해주세요.');
            return;
        }
        if (title.length > 20) {
            alert('제목은 20자 이하여야 합니다.');
            return;
        }
        if (!content.trim()) {
            alert('내용을 입력해주세요.');
            return;
        }
        if (content.length > 100) {
            alert('내용은 100자 이하여야 합니다.');
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('weather', weather);
        
        // 태그 처리 (쉼표로 구분)
        if (tags.trim()) {
            formData.append('tags', tags);
        }
        
        // 이미지 (선택사항)
        if (imageFile) {
            formData.append('imageFile', imageFile);
        }

        try {
            const response = await axios.post<ApiResponse<BoardResponse>>(
                `${BASE_URL}/api/v1/boards`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    },
                    withCredentials: true
                }
            );
            
            console.log('게시글 작성 성공:', response.data);
            alert(response.data.message || '게시글이 작성되었습니다.');
            navigate('/board');
        } catch (error: any) {
            console.error('게시글 작성 실패:', error);
            
            if (error.response?.data?.message) {
                alert(error.response.data.message);
            } else if (error.response?.status === 401) {
                alert('로그인이 필요합니다.');
                navigate('/login');
            } else {
                alert('게시글 작성에 실패했습니다.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBack = () => {
        navigate('/board');
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto max-w-2xl px-4">
                <div className="flex items-center justify-center mb-6 relative">
                    <FaArrowLeft 
                        onClick={handleBack} 
                        className="w-6 h-6 cursor-pointer absolute left-0 hover:text-purple-600"
                    />
                    <h2 className="text-2xl font-bold">게시글 작성</h2>
                </div>
                
                <div className="bg-white rounded-lg shadow-md p-6">
                    {/* 제목 */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            제목 <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="제목을 입력해주세요 (최대 20자)"
                            maxLength={20}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">{title.length}/20</p>
                    </div>

                    {/* 내용 */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            내용 <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="내용을 입력해주세요 (최대 100자)"
                            maxLength={100}
                            className="w-full p-3 border border-gray-300 rounded-lg h-32 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">{content.length}/100</p>
                    </div>

                    {/* 날씨 */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            날씨 <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-5 gap-2">
                            {[
                                { value: 'SUNNY', emoji: '☀️', label: '맑음' },
                                { value: 'CLOUDY', emoji: '☁️', label: '흐림' },
                                { value: 'RAINY', emoji: '🌧️', label: '비' },
                                { value: 'SNOWY', emoji: '❄️', label: '눈' },
                                { value: 'WINDY', emoji: '💨', label: '바람' }
                            ].map((w) => (
                                <button
                                    key={w.value}
                                    type="button"
                                    onClick={() => setWeather(w.value)}
                                    className={`p-3 border rounded-lg transition-all ${
                                        weather === w.value
                                            ? 'border-purple-500 bg-purple-50 text-purple-700'
                                            : 'border-gray-300 hover:border-purple-300'
                                    }`}
                                >
                                    <div className="text-2xl">{w.emoji}</div>
                                    <div className="text-xs mt-1">{w.label}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 태그 */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            태그 (선택사항)
                        </label>
                        <input
                            type="text"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            placeholder="태그를 쉼표로 구분하여 입력 (예: 데이트룩, 캐주얼)"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            쉼표(,)로 구분하여 여러 태그를 입력할 수 있습니다
                        </p>
                    </div>

                    {/* 이미지 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            이미지 (선택사항)
                        </label>
                        <input
                            type="file"
                            onChange={handleImageChange}
                            accept="image/*"
                            className="w-full p-2 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                        />
                        {imageFile && (
                            <p className="text-xs text-gray-500 mt-2">
                                선택된 파일: {imageFile.name}
                            </p>
                        )}
                    </div>

                    {/* 제출 버튼 */}
                    <button
                        onClick={handlePostSubmit}
                        disabled={isSubmitting}
                        className={`w-full p-3 rounded-lg font-semibold transition-colors ${
                            isSubmitting
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white hover:shadow-lg'
                        }`}
                    >
                        {isSubmitting ? '작성 중...' : '게시글 등록'}
                    </button>
                </div>

                {/* 안내 메시지 */}
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                        📝 <strong>작성 가이드</strong>
                    </p>
                    <ul className="text-xs text-blue-700 mt-2 ml-4 space-y-1">
                        <li>• 제목은 최대 20자, 내용은 최대 100자까지 입력 가능합니다</li>
                        <li>• 오늘의 날씨를 선택해주세요</li>
                        <li>• 태그와 이미지는 선택사항입니다</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default WritePage;