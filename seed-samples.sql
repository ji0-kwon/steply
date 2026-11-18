-- Steply 샘플 제도 19개 (전부 가상. 실제 기관·제도가 아님)
-- 날짜는 넣는 날(current_date) 기준으로 계산된다. 한 번만 실행할 것.
-- 되돌리기: delete from public.steply_programs where is_sample = true;  (저장·알림 기록도 같이 지워짐)

insert into public.steply_programs
  (name, summary, age_min, age_max, region, situation_tags, category,
   deadline, as_of_date, official_url, last_checked_on, is_sample)
values
('검정고시 첫걸음 도우미',
 '검정고시가 처음이어도 괜찮아요. 시험 일정과 준비 순서를 천천히 같이 살펴봐요.',
 14, 24, '전국 공통', array['검정고시 준비'], '학습',
 null, current_date - 20, 'https://example.com/steply/sample-01', current_date - 5, true),

('마음 쉼터 이야기방',
 '이야기하고 싶을 때 편하게 들러 보세요. 말하지 않아도 괜찮고, 언제든 쉬어 가도 돼요.',
 9, 24, '전국 공통', array['마음 돌봄 필요'], '상담',
 null, current_date - 15, 'https://example.com/steply/sample-02', current_date - 3, true),

('동네 진로 탐색 체험',
 '하루 동안 여러 직업을 가볍게 만나 볼 수 있어요. 마음에 드는 걸 하나만 찾아가도 충분해요.',
 15, 24, '서울', array['진로 탐색','일 경험 원함'], '일 경험',
 current_date + 14, current_date - 10, 'https://example.com/steply/sample-03', current_date - 7, true),

('바다마을 첫 일 경험',
 '짧은 시간부터 시작하는 일 경험이에요. 해 보고 나서 계속할지는 그때 정해도 돼요.',
 16, 24, '부산', array['일 경험 원함'], '일 경험',
 current_date + 3, current_date - 12, 'https://example.com/steply/sample-04', current_date - 2, true),

('달빛 검정고시 교실',
 '저녁에 모여 함께 공부하는 교실이에요. 내 속도에 맞춰 한 과목씩 시작해 봐요.',
 13, 19, '대구', array['검정고시 준비'], '학습',
 current_date + 30, current_date - 25, 'https://example.com/steply/sample-05', current_date - 10, true),

('이웃 생활 꾸러미',
 '필요한 생활용품을 함께 챙겨 드려요. 부담 없이 신청해 볼 수 있어요.',
 9, 24, '인천', array['경제적 어려움'], '생활',
 current_date + 60, current_date - 30, 'https://example.com/steply/sample-06', current_date - 12, true),

('또래 이야기 모임',
 '비슷한 고민을 가진 또래와 편하게 이야기해 보는 모임이에요. 듣기만 해도 좋아요.',
 13, 24, '광주', array['마음 돌봄 필요','진로 탐색'], '상담',
 null, current_date - 18, 'https://example.com/steply/sample-07', current_date - 4, true),

('자격증 응원 도움',
 '관심 있는 자격증 공부를 시작할 때 도움을 받아 볼 수 있어요. 이번 접수는 끝났어요.',
 16, 24, '대전', array['진로 탐색','경제적 어려움'], '학습',
 current_date - 10, current_date - 40, 'https://example.com/steply/sample-08', current_date - 15, true),

('첫 일터 체험 데이',
 '가까운 일터에서 반나절 체험해 봐요. 오늘이 접수 마지막 날이에요.',
 15, 24, '경기', array['일 경험 원함','진로 탐색'], '일 경험',
 current_date, current_date - 14, 'https://example.com/steply/sample-09', current_date - 1, true),

('숲속 쉬어가기 캠프',
 '자연 속에서 이틀 동안 쉬어 가요. 일정은 자유롭고 참여는 편한 만큼만 하면 돼요.',
 9, 18, '강원', array['마음 돌봄 필요'], '생활',
 current_date + 45, current_date - 22, 'https://example.com/steply/sample-10', current_date - 9, true),

('천천히 배우기 교실',
 '배우고 싶은 걸 천천히 골라 볼 수 있는 교실이에요. 어떤 상황이어도 함께할 수 있어요.',
 10, 24, '제주', '{}', '학습',
 null, current_date - 30, 'https://example.com/steply/sample-11', current_date - 11, true),

('식사·교통 든든 도움',
 '밥 먹는 일, 오가는 일이 걱정될 때 도움을 받아 볼 수 있어요. 확인한 지 오래돼서 공식 사이트에서 꼭 다시 봐 주세요.',
 9, 24, '전남', array['경제적 어려움'], '생활',
 null, current_date - 150, 'https://example.com/steply/sample-12', current_date - 120, true),

('언제든 마음 이야기 전화',
 '전화로 편하게 이야기해 볼 수 있어요. 말문이 안 열려도 괜찮아요.',
 9, 24, '경남', array['마음 돌봄 필요'], '상담',
 null, current_date - 8, 'https://example.com/steply/sample-13', current_date - 2, true),

('직업 알아보기 한 걸음',
 '궁금한 직업의 하루를 들어 보는 작은 모임이에요. 질문 한 개만 들고 와도 돼요.',
 14, 24, '충북', array['진로 탐색'], '일 경험',
 current_date + 7, current_date - 16, 'https://example.com/steply/sample-14', current_date - 6, true),

('혼자 시작하는 생활 도움',
 '생활을 꾸려 가는 데 필요한 도움을 한곳에서 살펴봐요. 확인한 지 시간이 지나서 공식 사이트에서 다시 봐 주세요.',
 16, 24, '전국 공통', array['경제적 어려움'], '생활',
 current_date + 20, current_date - 130, 'https://example.com/steply/sample-15', current_date - 100, true),

('합격 응원 지원금',
 '검정고시를 준비하는 동안 필요한 비용을 도와 드려요. 접수가 곧 끝나니 편할 때 열어 봐요.',
 13, 24, '서울', array['검정고시 준비','경제적 어려움'], '학습',
 current_date + 2, current_date - 9, 'https://example.com/steply/sample-16', current_date - 1, true),

('처음 만나는 상담 한 번',
 '어떤 도움이 있는지 같이 정리해 보는 첫 상담이에요. 아직 잘 몰라도 괜찮아요.',
 9, 24, '세종', '{}', '상담',
 null, current_date - 12, 'https://example.com/steply/sample-17', current_date - 3, true),

('울산 일 경험 도전 지원',
 '일 경험을 해 보는 동안 필요한 비용을 도와 드려요. 시간이 충분하니 천천히 알아봐요.',
 17, 24, '울산', array['일 경험 원함','경제적 어려움'], '일 경험',
 current_date + 90, current_date - 28, 'https://example.com/steply/sample-18', current_date - 14, true),

('집에서 해 보는 일 경험 맛보기',
 '온라인으로 일을 가볍게 체험해 볼 수 있어요. 집 밖으로 나가지 않아도 시작할 수 있어요.',
 15, 24, '전국 공통', array['일 경험 원함','진로 탐색'], '일 경험',
 current_date + 10, current_date - 18, 'https://example.com/steply/sample-19', current_date - 8, true);
