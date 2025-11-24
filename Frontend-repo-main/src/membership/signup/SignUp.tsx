import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa6";

interface User {
  email?: string;
  nickname?: string;
}

function SignUp() {
  const location = useLocation();
  const user: User = location.state?.user || {};

  const [email, setEmail] = useState<string>(user.email || "");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [nickname, setNickname] = useState<string>(user.nickname || "");
  const navigate = useNavigate();

  useEffect(() => {
    if (user.nickname) {
      setNickname(user.nickname);
    }
  }, [user.nickname]);

  // 회원가입 요청
  const handleSignUp = async () => {
    if (!email || !password || !confirmPassword || !nickname) {
      alert("모든 필드를 입력해 주세요.");
      return;
    }

    if (password !== confirmPassword) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }

    const userData = {
      email,
      password,
      confirmPassword,
      nickname,
    };

    try {
      const response = await fetch("/api/v1/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        // 백엔드에서 반환한 에러 메시지를 직접 표시
        const errorResponse = await response.json();
        alert(`회원가입 실패: ${errorResponse.message || "중복된 이메일 또는 닉네임입니다."}`);
        return;
      }

      alert("회원가입 성공! 로그인 페이지로 이동합니다.");
      navigate("/");
    } catch (error: any) {
      alert(`회원가입 중 오류 발생: ${error.message}`);
    }
  };

  const handleBack = () => {
    navigate("/");
  };

  return (
    <div>
      <FaArrowLeft onClick={handleBack} className="w-6 h-6 ml-2 mt-2 cursor-pointer" />
      <h1 className="text-center text-3xl font-bold mt-32">회원가입</h1>

      <div className="flex flex-col items-center mt-20">
        {/* 이메일 */}
        <div className="w-10/12 mb-3">
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            className="border rounded-lg w-full p-2"
            onChange={(e) => setEmail(e.target.value)}
            readOnly={!!user.email}
          />
        </div>

        {/* 비밀번호 */}
        <div className="w-10/12 mb-3">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            className="border rounded-lg w-full p-2"
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {/* 비밀번호 확인 */}
        <div className="w-10/12 mb-3">
          <label htmlFor="confirmPassword">비밀번호 확인</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            className="border rounded-lg w-full p-2"
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        {/* 닉네임 */}
        <div className="w-10/12 mb-3">
          <label htmlFor="nickname">닉네임</label>
          <input
            id="nickname"
            name="nickname"
            type="text"
            value={nickname}
            className="border rounded-lg w-full p-2"
            onChange={(e) => setNickname(e.target.value)}
            readOnly={!!user.nickname}
          />
        </div>

        <button
          className="bg-blue-400 text-white rounded-lg w-10/12 p-2 mt-6 hover:bg-blue-600 transition duration-300"
          onClick={handleSignUp}
        >
          회원가입
        </button>
      </div>
    </div>
  );
}

export default SignUp;
