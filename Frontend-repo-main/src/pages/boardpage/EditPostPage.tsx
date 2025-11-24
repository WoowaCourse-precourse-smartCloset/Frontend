import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080';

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

const EditPostPage: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [weather, setWeather] = useState('SUNNY');
  const [tags, setTags] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.get<ApiResponse<BoardResponse>>(
          `${BASE_URL}/api/v1/boards/${postId}`,
          { withCredentials: true }
        );
        const post = response.data.data;
        
        setTitle(post.title);
        setContent(post.content);
        setWeather(post.weather);
        setTags(post.tags ? post.tags.join(', ') : '');
        setCurrentImageUrl(post.imageUrl);
      } catch (error) {
        console.error('게시글 조회 실패:', error);
        alert('게시글을 불러올 수 없습니다.');
        navigate('/board');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [postId, navigate]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSave = async () => {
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

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('weather', weather);
      
      if (tags.trim()) {
        formData.append('tags', tags);
      }
      
      if (imageFile) {
        formData.append('imageFile', imageFile);
      }

      await axios.put(
        `${BASE_URL}/api/v1/boards/${postId}/with-image`,
        formData,
        {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      alert('게시글이 수정되었습니다.');
      navigate(`/post/${postId}`);
    } catch (error: any) {
      console.error('게시글 수정 실패:', error);
      alert(error.response?.data?.message || '게시글 수정에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto max-w-2xl px-4">
        <div className="flex items-center justify-center mb-6 relative">
          <FaArrowLeft
            onClick={() => navigate(`/post/${postId}`)}
            className="w-6 h-6 cursor-pointer absolute left-0 hover:text-purple-600"
          />
          <h2 className="text-2xl font-bold">게시글 수정</h2>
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

          {/* 현재 이미지 */}
          {currentImageUrl && !imageFile && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                현재 이미지
              </label>
              <img
                src={currentImageUrl}
                alt="현재 이미지"
                className="w-full max-h-64 object-cover rounded-lg"
              />
            </div>
          )}

          {/* 이미지 변경 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              이미지 {currentImageUrl ? '변경' : '추가'} (선택사항)
            </label>
            <input
              type="file"
              onChange={handleImageChange}
              accept="image/*"
              className="w-full p-2 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
            />
            {imageFile && (
              <p className="text-xs text-gray-500 mt-2">
                새로 선택된 파일: {imageFile.name}
              </p>
            )}
          </div>

          {/* 버튼 */}
          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/post/${postId}`)}
              className="flex-1 p-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
            >
              취소
            </button>
            <button
              onClick={handleSave}
              disabled={isSubmitting}
              className={`flex-1 p-3 rounded-lg font-semibold transition-colors ${
                isSubmitting
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white hover:shadow-lg'
              }`}
            >
              {isSubmitting ? '수정 중...' : '수정 완료'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditPostPage;