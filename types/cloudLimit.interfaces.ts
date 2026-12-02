export interface CloudLimitModelUsage {
  model: string;
  label: string;
  count: number;
}

/** 관리자 화면의 클라우드 생성 한도와 오늘 사용량 */
export interface CloudLimitStatus {
  /** 클라우드 모델 전체 하루 생성 한도. null이면 제한 없음, 0이면 막는다. */
  dailyLimit: number | null;
  /** 오늘(KST) 날짜 키 "YYYY-MM-DD" */
  dateKey: string;
  /** 오늘 접수해 성공했거나 진행 중인 클라우드 생성 수. 실패한 생성은 세지 않는다. */
  used: number;
  byModel: CloudLimitModelUsage[];
}
