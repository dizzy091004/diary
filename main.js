/**
 * 감정 일기 앱 (음성 중심 & 고도화된 답변 로직 버전)
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM 요소 참조
    const voiceStartBtn = document.getElementById('voice-start-btn');
    const aiAskBtn = document.getElementById('ai-ask-btn');
    const speechResult = document.getElementById('speech-result');
    const statusMessage = document.getElementById('status-message');
    const voiceSection = document.querySelector('.voice-interaction-section');
    const responseSection = document.getElementById('ai-response-section');
    const responseContent = document.getElementById('ai-response-content');

    // 음성 인식 객체 설정
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isRecording = false;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.lang = 'ko-KR';
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onstart = () => {
            isRecording = true;
            voiceSection.classList.add('recording');
            statusMessage.textContent = '당신의 이야기를 경청하고 있어요...';
            voiceStartBtn.querySelector('span').textContent = '대화 중지하기';
            voiceStartBtn.querySelector('i').setAttribute('data-lucide', 'square');
            lucide.createIcons();
            speechResult.textContent = ''; 
        };

        recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            speechResult.textContent = finalTranscript || interimTranscript;
            
            if (speechResult.textContent.trim().length > 0) {
                aiAskBtn.disabled = false;
                aiAskBtn.classList.remove('secondary-btn');
                aiAskBtn.classList.add('primary-btn');
            }
        };

        recognition.onend = () => {
            isRecording = false;
            voiceSection.classList.remove('recording');
            statusMessage.textContent = '들려주신 이야기를 정리 중입니다.';
            voiceStartBtn.querySelector('span').textContent = '대화 다시 시작';
            voiceStartBtn.querySelector('i').setAttribute('data-lucide', 'play');
            lucide.createIcons();
        };

        recognition.onerror = (event) => {
            console.error('음성 인식 오류:', event.error);
            statusMessage.textContent = '마이크 인식이 원활하지 않아요. 다시 시도해 볼까요?';
            stopRecording();
        };
    }

    // 녹음 제어
    function toggleRecording() {
        if (isRecording) {
            recognition.stop();
        } else {
            recognition.start();
        }
    }

    function stopRecording() {
        if (recognition && isRecording) {
            recognition.stop();
        }
    }

    voiceStartBtn.addEventListener('click', toggleRecording);

    // AI 상담사 답변 생성 로직
    aiAskBtn.addEventListener('click', () => {
        const text = speechResult.textContent.trim();

        if (!text || text === '상담사에게 하실 말씀이 여기에 표시됩니다...') {
            alert('상담을 시작하려면 먼저 말씀을 들려주세요!');
            return;
        }

        aiAskBtn.disabled = true;
        aiAskBtn.innerHTML = '<i data-lucide="loader-2" class="spin"></i> <span>깊이 고민 중...</span>';
        lucide.createIcons();

        setTimeout(() => {
            const response = analyzeAndRespond(text);
            
            responseContent.innerHTML = '';
            responseSection.classList.remove('hidden');
            
            typeWriter(response, responseContent);

            aiAskBtn.disabled = false;
            aiAskBtn.innerHTML = '<i data-lucide="sparkles"></i> <span>AI 상담사에게 물어보기</span>';
            lucide.createIcons();
            
            responseSection.scrollIntoView({ behavior: 'smooth' });
        }, 1500);
    });

    /**
     * 감정 분석 및 다양한 답변 풀을 활용한 응답 생성
     */
    function analyzeAndRespond(text) {
        // 답변 데이터베이스
        const responsePool = {
            joy: [
                "정말 멋진 소식이네요! 당신의 목소리에서 뿜어져 나오는 긍정적인 에너지가 여기까지 전해져요.",
                "우와! 그렇게 기쁜 일이 있었다니 저도 덩달아 행복해지네요. 오늘을 꼭 기억해요!",
                "행복은 나눌수록 커진다고 하죠? 이렇게 들려줘서 고마워요. 이 기분을 마음껏 만끽하세요!",
                "정말 축하해요! 당신이 노력한 결실을 맺은 것 같아 제가 다 뿌듯합니다.",
                "세상이 온통 당신을 응원하는 것 같은 하루네요. 이 행운이 계속되길 바랄게요."
            ],
            sadness: [
                "많이 힘들었겠군요... 당신의 슬픔을 제가 다 안아줄 수는 없지만, 여기서 끝까지 들어줄게요.",
                "마음이 참 무겁겠어요. 가끔은 울어도 괜찮아요. 눈물은 마음의 먼지를 씻어내는 과정이니까요.",
                "그런 일이 있었군요... 혼자서 얼마나 마음을 졸였을지 상상도 안 가요. 정말 고생 많았어요.",
                "지금은 아무런 위로도 들리지 않겠지만, 당신은 생각보다 훨씬 단단한 사람이라는 걸 잊지 마세요.",
                "따뜻한 코코아 한 잔 마시면서 오늘 밤은 푹 쉬는 게 어떨까요? 제가 곁에 있을게요."
            ],
            stress: [
                "공부 때문에 스트레스가 정말 심했나 봐요. 고등학생이라는 시기가 참 쉽지 않죠?",
                "시험이나 성적... 우리를 힘들게 하는 것들이 참 많네요. 하지만 당신의 가치는 점수로 매길 수 없어요.",
                "조금 쉬어가도 괜찮아요. 앞만 보고 달리면 금방 지치기 마련이거든요. 잠시 숨을 골라보세요.",
                "막막한 기분이 드는 건 당연해요. 하지만 한 걸음씩 가다 보면 분명 길이 보일 거예요.",
                "오늘 하루 정말 치열하게 살아냈네요. 결과와 상관없이 당신의 노력은 이미 충분히 빛나고 있어요."
            ],
            anger: [
                "정말 화가 날 만한 상황이네요! 저라도 그랬을 거예요. 감정을 꾹 참지 말고 털어버려요.",
                "부당하다고 느껴지는 일들이 우리를 괴롭힐 때가 있죠. 화를 내는 건 아주 자연스러운 방어 기제예요.",
                "누군가 당신의 마음을 아프게 했군요. 그런 말이나 행동은 무시해 버려도 좋아요. 당신은 소중하니까요.",
                "답답하고 억울한 마음, 제가 다 들어드릴게요. 여기서 다 쏟아내고 마음을 좀 가라앉혀 봐요.",
                "화가 치밀어 오를 때는 잠시 그 상황에서 벗어나 보세요. 당신의 평온함이 가장 중요하니까요."
            ],
            exhaustion: [
                "몸도 마음도 많이 지쳐 보이네요... 번아웃이 온 건 아닐까 걱정돼요.",
                "오늘은 모든 걸 내려놓고 일찍 자보는 게 어떨까요? 당신에게는 휴식이 가장 큰 보약이에요.",
                "쉼 없이 달려오느라 고생했어요. 가끔은 아무것도 하지 않는 시간도 필요하답니다.",
                "에너지가 바닥난 느낌이 들 때는 자신을 탓하지 마세요. 그만큼 최선을 다했다는 증거니까요.",
                "내일의 당신을 위해 오늘은 자신을 좀 더 아껴주세요. 당신은 쉴 자격이 충분해요."
            ],
            neutral: [
                "소소한 일상을 공유해 주셔서 감사해요. 그런 평범한 하루가 모여 당신을 만든답니다.",
                "오늘 하루를 차분하게 돌아보는 시간을 가지셨군요. 당신의 깊은 생각이 느껴져요.",
                "어떤 이야기를 더 들려주실지 궁금해요. 제가 항상 여기서 기다리고 있을게요.",
                "당신과 대화하다 보면 저도 많은 걸 배우게 돼요. 항상 진솔하게 말해줘서 고마워요.",
                "오늘의 경험이 내일의 당신에게 작은 밑거름이 되길 바라요. 응원합니다!"
            ]
        };

        // 키워드 분석을 통한 카테고리 선정
        let category = 'neutral';
        
        if (/(기뻐|행복|좋아|최고|성공|해냈|웃음|즐거|대박)/.test(text)) {
            category = 'joy';
        } else if (/(슬퍼|우울|눈물|울었|서러|외로|죽고|속상)/.test(text)) {
            category = 'sadness';
        } else if (/(시험|공부|학원|성적|대학|진로|스트레스|막막|미래)/.test(text)) {
            category = 'stress';
        } else if (/(화나|짜증|어이|부당|억울|빡|미워|싸웠)/.test(text)) {
            category = 'anger';
        } else if (/(힘들어|지쳐|피곤|졸려|번아웃|쉬고|에너지|포기|귀찮)/.test(text)) {
            category = 'exhaustion';
        }

        // 해당 카테고리에서 무작위 답변 선택
        const options = responsePool[category];
        return options[Math.floor(Math.random() * options.length)];
    }

    function typeWriter(text, element) {
        let i = 0;
        const speed = 40;
        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;
                setTimeout(type, speed);
            }
        }
        type();
    }
});

// 스핀 애니메이션 스타일
if (!document.getElementById('spin-style')) {
    const style = document.createElement('style');
    style.id = 'spin-style';
    style.textContent = `
        .spin { animation: rotate 2s linear infinite; display: inline-block; }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    `;
    document.head.appendChild(style);
}
