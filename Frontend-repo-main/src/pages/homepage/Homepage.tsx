import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Footer from '../../footer/Footer';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

interface WeatherData {
    date: string;
    icon: string;
    highTemp: number;
    lowTemp: number;
    description: string;
}

interface RecommendationResponse {
    recommendation: string;
    weather: string;
    temperature: number;
    suggestedItems: string[];
}

const Homepage: React.FC = () => {
    const [weeklyWeather, setWeeklyWeather] = useState<WeatherData[]>([]);
    const [currentDayIndex, setCurrentDayIndex] = useState(0);
    const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    
    // 추천 폼 데이터 (weather는 자동 설정)
    const [formData, setFormData] = useState({
        weather: 'SUNNY',
        temperature: 20,
        occasion: '',
        gender: '',
        style: ''
    });
    
    const [recommendation, setRecommendation] = useState<RecommendationResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const weatherOptions = [
        { value: 'SUNNY', label: '맑음', emoji: '☀️', keywords: ['맑음', 'clear', 'sunny'] },
        { value: 'CLOUDY', label: '흐림', emoji: '☁️', keywords: ['흐림', 'cloud', 'overcast'] },
        { value: 'RAINY', label: '비', emoji: '🌧️', keywords: ['비', 'rain', 'drizzle'] },
        { value: 'SNOWY', label: '눈', emoji: '❄️', keywords: ['눈', 'snow'] },
        { value: 'WINDY', label: '바람', emoji: '💨', keywords: ['바람', 'wind'] }
    ];

    // 날씨 데이터 가져오기
    useEffect(() => {
        const fetchWeather = async (lat: number, lon: number) => {
            const apiKey = '80893c87e1b6f206b88f0cc97fdbe141';
            const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=kr`;

            try {
                const response = await axios.get(url);
                const data = response.data;

                const dailyData = data.list.reduce((acc: any, curr: any) => {
                    const date = new Date(curr.dt * 1000).toLocaleDateString('ko-KR', { weekday: 'long' });
                    let existingDay = acc.find((day: any) => day.date === date);

                    if (existingDay) {
                        existingDay.highTemp = Math.max(existingDay.highTemp, curr.main.temp_max);
                        existingDay.lowTemp = Math.min(existingDay.lowTemp, curr.main.temp_min);
                    } else {
                        existingDay = {
                            date,
                            icon: curr.weather[0].icon,
                            highTemp: curr.main.temp_max,
                            lowTemp: curr.main.temp_min,
                            description: curr.weather[0].description
                        };
                        acc.push(existingDay);
                    }
                    if (curr.dt_txt.includes("12:00:00")) {
                        existingDay.icon = curr.weather[0].icon;
                    }

                    return acc;
                }, []);

                const formattedWeather = dailyData.map((day: WeatherData) => ({
                    ...day,
                    highTemp: Math.round(day.highTemp),
                    lowTemp: Math.round(day.lowTemp)
                }));

                setWeeklyWeather(formattedWeather);
                
                // 첫 날의 날씨로 폼 초기화 (자동 설정)
                if (formattedWeather.length > 0) {
                    const currentWeather = formattedWeather[0];
                    setFormData(prev => ({
                        ...prev,
                        temperature: Math.round((currentWeather.highTemp + currentWeather.lowTemp) / 2),
                        weather: mapWeatherToType(currentWeather.description)
                    }));
                }
            } catch (error) {
                console.error('날씨 데이터를 불러오는데 실패했습니다', error);
            }
        };

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    console.log('위치 정보:', { latitude, longitude });
                    setLocation({ latitude, longitude });
                    fetchWeather(latitude, longitude);
                },
                (error) => {
                    console.error('위치 정보를 가져오는데 실패했습니다', error);
                }
            );
        } else {
            console.error('Geolocation을 지원하지 않는 브라우저입니다.');
        }
    }, []);

    // 날씨 설명을 WeatherType으로 매핑
    const mapWeatherToType = (description: string): string => {
        const lowerDesc = description.toLowerCase();
        
        for (const option of weatherOptions) {
            if (option.keywords.some(keyword => lowerDesc.includes(keyword))) {
                return option.value;
            }
        }
        
        return 'SUNNY';
    };

    // 날짜 변경 시 온도와 날씨 자동 업데이트
    useEffect(() => {
        if (weeklyWeather.length > 0) {
            const currentWeather = weeklyWeather[currentDayIndex];
            setFormData(prev => ({
                ...prev,
                temperature: Math.round((currentWeather.highTemp + currentWeather.lowTemp) / 2),
                weather: mapWeatherToType(currentWeather.description)
            }));
        }
    }, [currentDayIndex, weeklyWeather]);

    const handlePrevDay = () => {
        setCurrentDayIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : weeklyWeather.length - 1));
    };

    const handleNextDay = () => {
        setCurrentDayIndex((prevIndex) => (prevIndex < weeklyWeather.length - 1 ? prevIndex + 1 : 0));
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // 현재 날씨 정보 가져오기
    const getCurrentWeatherInfo = () => {
        const option = weatherOptions.find(w => w.value === formData.weather);
        return {
            emoji: option?.emoji || '☀️',
            label: option?.label || '맑음'
        };
    };

    // AI 추천 받기
    const handleGetRecommendation = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post(
                'http://localhost:8080/api/v1/recommendations',
                formData,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    withCredentials: true
                }
            );

            setRecommendation(response.data.data);
        } catch (err: any) {
            setError(err.response?.data?.message || '추천을 받는 중 오류가 발생했습니다.');
            console.error('추천 요청 중 에러 발생:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {/* 헤더 */}
            <div className="bg-white shadow-sm">
                <h1 className="font-tenor text-2xl p-4 ml-2 font-bold tracking-tight bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-transparent bg-clip-text inline-block">
                    코디'ing
                </h1>
            </div>

            {/* 메인 컨텐츠 */}
            <div className="flex-grow overflow-y-auto pb-24">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    {/* 날씨 정보 섹션 */}
                    <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
                        <h2 className="text-lg font-bold mb-4 text-gray-800">📅 오늘의 날씨</h2>
                        {weeklyWeather.length > 0 ? (
                            <div className="flex items-center justify-between">
                                <button 
                                    onClick={handlePrevDay} 
                                    className="text-2xl p-3 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                    <FaChevronLeft />
                                </button>
                                <div className="flex flex-col items-center flex-grow">
                                    <span className="text-lg font-semibold text-gray-700 mb-2">
                                        {weeklyWeather[currentDayIndex].date}
                                    </span>
                                    
                                    {/* 날씨 타입 표시 (읽기 전용) */}
                                    <div className="flex items-center gap-3 mb-3 bg-purple-50 px-4 py-2 rounded-xl border-2 border-purple-200">
                                        <span className="text-3xl">{getCurrentWeatherInfo().emoji}</span>
                                        <span className="text-lg font-bold text-purple-800">
                                            {getCurrentWeatherInfo().label}
                                        </span>
                                    </div>
                                    
                                    <img
                                        src={`http://openweathermap.org/img/wn/${weeklyWeather[currentDayIndex].icon}@2x.png`}
                                        alt="날씨 아이콘"
                                        className="w-20 h-20"
                                    />
                                    <span className="text-sm text-gray-600 mb-2">
                                        {weeklyWeather[currentDayIndex].description}
                                    </span>
                                    <span className="text-lg font-bold text-gray-800">
                                        최고 {weeklyWeather[currentDayIndex].highTemp}°C / 최저 {weeklyWeather[currentDayIndex].lowTemp}°C
                                    </span>
                                </div>
                                <button 
                                    onClick={handleNextDay} 
                                    className="text-2xl p-3 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                    <FaChevronRight />
                                </button>
                            </div>
                        ) : (
                            <div className="flex justify-center py-8">
                                <span className="text-gray-500">날씨 정보를 불러오는 중...</span>
                            </div>
                        )}
                    </div>

                    {/* AI 추천 폼 */}
                    <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
                        <h2 className="text-lg font-bold mb-6 text-gray-800">🎯 AI 옷차림 추천</h2>
                        
                        <div className="space-y-6">
                            {/* 온도 조정 */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    기온 조정 ({formData.temperature}°C)
                                </label>
                                <p className="text-xs text-gray-500 mb-3">
                                    💡 실제 날씨보다 덥거나 추울 경우 온도를 조정해보세요
                                </p>
                                <input
                                    type="range"
                                    name="temperature"
                                    min="-20"
                                    max="40"
                                    value={formData.temperature}
                                    onChange={handleChange}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                    <span>-20°C</span>
                                    <span>0°C</span>
                                    <span>20°C</span>
                                    <span>40°C</span>
                                </div>
                            </div>

                            {/* 상황 */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    상황 (선택사항)
                                </label>
                                <select
                                    name="occasion"
                                    value={formData.occasion}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                >
                                    <option value="">선택하지 않음</option>
                                    <option value="출근">출근</option>
                                    <option value="데이트">데이트</option>
                                    <option value="운동">운동</option>
                                    <option value="여행">여행</option>
                                    <option value="캐주얼">캐주얼</option>
                                    <option value="면접">면접</option>
                                    <option value="결혼식">결혼식</option>
                                </select>
                            </div>

                            {/* 성별 */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    성별 (선택사항)
                                </label>
                                <div className="flex gap-2">
                                    {['남성', '여성'].map(gender => (
                                        <button
                                            key={gender}
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, gender }))}
                                            className={`flex-1 py-2 px-4 rounded-xl border-2 font-medium transition-all ${
                                                formData.gender === gender
                                                    ? 'border-purple-500 bg-purple-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            {gender}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 스타일 */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    선호 스타일 (선택사항)
                                </label>
                                <input
                                    type="text"
                                    name="style"
                                    value={formData.style}
                                    onChange={handleChange}
                                    placeholder="예: 캐주얼, 포멀, 스트리트 등"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                />
                            </div>

                            {/* 추천 요약 */}
                            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border-2 border-purple-200">
                                <h3 className="font-semibold text-gray-800 mb-2 text-sm">📋 추천 조건</h3>
                                <div className="space-y-1 text-sm text-gray-700">
                                    <p>• 날씨: <span className="font-bold">{getCurrentWeatherInfo().emoji} {getCurrentWeatherInfo().label}</span></p>
                                    <p>• 기온: <span className="font-bold">{formData.temperature}°C</span></p>
                                    {formData.occasion && <p>• 상황: <span className="font-bold">{formData.occasion}</span></p>}
                                    {formData.gender && <p>• 성별: <span className="font-bold">{formData.gender}</span></p>}
                                    {formData.style && <p>• 스타일: <span className="font-bold">{formData.style}</span></p>}
                                </div>
                            </div>

                            {/* 추천 버튼 */}
                            <button
                                onClick={handleGetRecommendation}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white py-4 px-6 rounded-xl font-bold text-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {loading ? '✨ AI가 추천 중...' : '🎯 옷차림 추천 받기'}
                            </button>
                        </div>
                    </div>

                    {/* 에러 메시지 */}
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-lg">
                            <p className="text-red-800 font-medium">⚠️ {error}</p>
                        </div>
                    )}

                    {/* 추천 결과 */}
                    {recommendation && (
                        <div className="bg-white rounded-2xl shadow-md p-6">
                            <h2 className="text-xl font-bold mb-4 text-gray-800">
                                ✨ AI 추천 결과
                            </h2>
                            
                            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 mb-4">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="text-4xl">
                                        {getCurrentWeatherInfo().emoji}
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold text-gray-800">{recommendation.weather}</p>
                                        <p className="text-gray-600 font-medium">{recommendation.temperature}°C</p>
                                    </div>
                                </div>

                                <div className="bg-white rounded-lg p-4 mb-4">
                                    <pre className="whitespace-pre-wrap font-sans text-gray-700 leading-relaxed">
                                        {recommendation.recommendation}
                                    </pre>
                                </div>

                                {/* 추천 아이템 */}
                                {recommendation.suggestedItems?.length > 0 && (
                                    <div>
                                        <h3 className="font-semibold text-gray-800 mb-3">
                                            🏷️ 추천 아이템
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {recommendation.suggestedItems.map((item, index) => (
                                                <span
                                                    key={index}
                                                    className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold"
                                                >
                                                    {item}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Homepage;