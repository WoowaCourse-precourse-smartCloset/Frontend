import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaRegUserCircle } from 'react-icons/fa';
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

interface CommentResponse {
  commentId: number;
  content: string;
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

const PostDetailPage: React.FC = () => {
  const { boardId } = useParams<{ boardId: string }>();
  const navigate = useNavigate();

  const [board, setBoard] = useState<BoardResponse | null>(null);
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  // 날씨 이모지 매핑
  const getWeatherEmoji = (weather: string) => {
    const map: Record<string, string> = {
      SUNNY: '☀️',
      CLOUDY: '☁️',
      RAINY: '🌧️',
      SNOWY: '❄️',
      WINDY: '💨',
    };
    return map[weather] || '🌈';
  };

  // 게시글 조회
  const fetchBoard = async () => {
    try {
      const response = await axios.get<ApiResponse<BoardResponse>>(
        `${BASE_URL}/api/v1/boards/${boardId}`,
        { withCredentials: true }
      );
      setBoard(response.data.data);
    } catch (error) {
      console.error('게시글 조회 실패:', error);
      alert('게시글을 불러올 수 없습니다.');
      navigate('/board');
    }
  };

  // 댓글 목록 조회
  const fetchComments = async () => {
    try {
      const response = await axios.get<ApiResponse<CommentResponse[]>>(
        `${BASE_URL}/api/v1/boards/${boardId}/comments`,
        { withCredentials: true }
      );
      setComments(response.data.data);
    } catch (error) {
      console.error('댓글 조회 실패:', error);
    }
  };

  // 댓글 작성
  const handleCommentSubmit = async () => {
    if (!newComment.trim()) {
      alert('댓글 내용을 입력해주세요.');
      return;
    }
    if (newComment.length > 100) {
      alert('댓글은 100자 이하여야 합니다.');
      return;
    }

    try {
      await axios.post<ApiResponse<CommentResponse>>(
        `${BASE_URL}/api/v1/boards/${boardId}/comments`,
        { content: newComment },
        { withCredentials: true }
      );
      setNewComment('');
      fetchComments();
    } catch (error: any) {
      console.error('댓글 작성 실패:', error);
      alert(error.response?.data?.message || '댓글 작성 실패');
    }
  };

  // 댓글 삭제
  const handleCommentDelete = async (commentId: number) => {
    if (!window.confirm('댓글을 삭제하시겠습니까?')) return;

    try {
      await axios.delete(`${BASE_URL}/api/v1/boards/${boardId}/comments/${commentId}`, {
        withCredentials: true,
      });
      fetchComments();
    } catch (error: any) {
      console.error('댓글 삭제 실패:', error);
      alert(error.response?.data?.message || '댓글 삭제 실패');
    }
  };

  // 게시글 삭제
  const handleBoardDelete = async () => {
    if (!window.confirm('게시글을 삭제하시겠습니까?')) return;

    try {
      await axios.delete(`${BASE_URL}/api/v1/boards/${boardId}`, { withCredentials: true });
      alert('게시글이 삭제되었습니다.');
      navigate('/board');
    } catch (error: any) {
      console.error('게시글 삭제 실패:', error);
      alert(error.response?.data?.message || '게시글 삭제 실패');
    }
  };

  // 게시글 수정 페이지로 이동
  const handleBoardEdit = () => {
    navigate(`/edit/${boardId}`);
  };

  useEffect(() => {
    const storedId = localStorage.getItem('userId');
    if (storedId) setCurrentUserId(Number(storedId));

    const load = async () => {
      setIsLoading(true);
      await Promise.all([fetchBoard(), fetchComments()]);
      setIsLoading(false);
    };
    load();
  }, [boardId]);

  if (isLoading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
      </div>
    );

  if (!board)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500">게시글을 찾을 수 없습니다.</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white shadow-sm p-4 sticky top-0 z-10">
        <div className="container mx-auto max-w-3xl flex items-center justify-between">
          <FaArrowLeft onClick={() => navigate('/board')} className="w-6 h-6 cursor-pointer hover:text-purple-600" />
          <h1 className="text-xl font-bold">게시글</h1>
          <div className="w-6" />
        </div>
      </div>

      <div className="container mx-auto max-w-3xl p-4">
        {/* 게시글 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-4">
          {board.imageUrl && (
            <img src={board.imageUrl} alt={board.title} className="w-full max-h-96 object-cover rounded-lg mb-4" />
          )}

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <FaRegUserCircle className="w-10 h-10 mr-3 text-gray-400" />
              <div>
                <p className="font-bold">{board.nickname}</p>
                <p className="text-xs text-gray-500">{new Date(board.createdAt).toLocaleString('ko-KR')}</p>
              </div>
            </div>

            {Number(currentUserId) === Number(board.userId) && (
              <div className="flex gap-2">
                <button onClick={handleBoardEdit} className="text-sm text-blue-600 hover:text-blue-800">
                  수정
                </button>
                <button onClick={handleBoardDelete} className="text-sm text-red-600 hover:text-red-800">
                  삭제
                </button>
              </div>
            )}
          </div>

          <h2 className="text-2xl font-bold mb-3">{board.title}</h2>
          <p className="text-gray-700 mb-4 whitespace-pre-wrap">{board.content}</p>

          {board.tags && board.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-4">
              {board.tags.map((tag, i) => (
                <span key={i} className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center text-gray-600">
            <span className="text-2xl mr-2">{getWeatherEmoji(board.weather)}</span>
            <span className="text-sm">오늘의 날씨</span>
          </div>
        </div>

        {/* 댓글 섹션 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold mb-4">댓글 ({comments.length})</h3>

          <div className="mb-6">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="댓글을 입력하세요 (최대 100자)"
              maxLength={100}
              className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-purple-500"
              rows={3}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-500">{newComment.length}/100</span>
              <button onClick={handleCommentSubmit} className="px-4 py-2 bg-purple-600 text-white rounded-lg">
                댓글 작성
              </button>
            </div>
          </div>

          {comments.length === 0 ? (
            <p className="text-center text-gray-500 py-8">첫 댓글을 남겨보세요! 💬</p>
          ) : (
            comments.map((c) => (
              <div key={c.commentId} className="border-b border-gray-200 pb-4">
                <div className="flex justify-between">
                  <div className="flex items-center mb-2">
                    <FaRegUserCircle className="w-8 h-8 mr-2 text-gray-400" />
                    <div>
                      <p className="font-semibold text-sm">{c.nickname}</p>
                      <p className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleString('ko-KR')}</p>
                    </div>
                  </div>
                  {Number(currentUserId) === Number(c.userId) && (
                    <button
                      onClick={() => handleCommentDelete(c.commentId)}
                      className="text-xs text-red-600 hover:text-red-800"
                    >
                      삭제
                    </button>
                  )}
                </div>
                <p className="text-gray-700 ml-10">{c.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetailPage;
