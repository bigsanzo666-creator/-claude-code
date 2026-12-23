import { INVITE_DISCOUNT_KRW, INVITE_MIN_ORDER_KRW, INVITE_REWARD_DAYS, INVITE_REWARD_NAME, NAMING_OR_DATE_TIER } from '../../commerce/src/referral.ts';
/**
 * 벗의 증표 (친구 추천) 배지 및 공유 UI.
 */

export const REFERRAL_BADGE_CSS = `
.nb-invite-box {
  margin: 28px 0 20px;
  padding: 22px 20px;
  background: rgba(212, 175, 55, 0.07);
  border: 1px solid rgba(212, 175, 55, 0.35);
  border-radius: 12px;
  text-align: center;
}
.nb-invite-head {
  font-size: 16px;
  font-weight: 800;
  color: #f3e5ab;
  margin-bottom: 6px;
  letter-spacing: -0.02em;
}
.nb-invite-code {
  font-size: 15px;
  color: #e8e2f0;
  margin-bottom: 10px;
}
.nb-invite-code b {
  color: #f6d878;
  font-size: 18px;
  letter-spacing: 0.05em;
  padding: 2px 8px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 6px;
}
.nb-invite-reward-box {
  margin: 10px 0 14px;
  padding: 10px 14px;
  background: rgba(212, 175, 55, 0.12);
  border: 1px solid rgba(212, 175, 55, 0.4);
  border-radius: 8px;
}
.nb-invite-reward-main {
  font-size: 15px;
  font-weight: 700;
  color: #f3e5ab;
  line-height: 1.5;
  word-break: keep-all;
}
.nb-invite-reward-main b {
  color: #4ade80;
  font-size: 16px;
}
.nb-invite-desc {
  font-size: 14.5px;
  color: #c8c2d4;
  line-height: 1.85;
  margin: 0 0 16px;
}
.nb-invite-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}
.nb-invite-btn {
  padding: 10px 18px;
  font-size: 15px;
  font-weight: 700;
  border-radius: 8px;
  border: 1px solid rgba(212, 175, 55, 0.5);
  background: #d4af37;
  color: #18151f;
  cursor: pointer;
  font-family: inherit;
  transition: opacity .15s;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.nb-invite-btn:hover {
  opacity: .9;
}
.nb-invite-btn.kakao {
  background: #fee500;
  border-color: #e5cc00;
  color: #191919;
}
.nb-invite-btn.status {
  background: rgba(212, 175, 55, 0.15);
  border-color: #d4af37;
  color: #f5f5f7;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.nb-invite-toast {
  font-size: 14px;
  color: #4ade80;
  margin: 10px 0 0;
}
`;

export function renderInviteBadge(code?: string | null): string {
  const safeCode = (code || '').trim().toLowerCase();
  if (!safeCode) {
    return `
<div class="nb-invite-box">
  <div class="nb-invite-head">벗에게 알려주게</div>
  <div class="nb-invite-reward-box">
    <div class="nb-invite-reward-main">벗은 <b>${INVITE_DISCOUNT_KRW.toLocaleString('ko-KR')}원</b> 할인 · 그대는 <b>${INVITE_REWARD_NAME}</b> 무료</div>
  </div>
  <p class="nb-invite-desc">증표를 받으시려면 받으실 메일 주소를 적어 주십시오.<br>벗이 첫 점사(${(INVITE_MIN_ORDER_KRW / 10000)}만원 이상)를 받으면, 그대에게 <b>${INVITE_REWARD_NAME}</b> 보답을 드린다네.</p>
  <div class="nb-invite-actions">
    <a href="/invite" class="nb-invite-btn" id="nbGoInviteBtn">증표 발급받기</a>
  </div>
</div>
`;
  }
  return `
<div class="nb-invite-box">
  <div class="nb-invite-head">벗에게 알려주게</div>
  <div class="nb-invite-code">그대의 증표 — <b>${safeCode}</b></div>
  <div class="nb-invite-reward-box">
    <div class="nb-invite-reward-main">벗은 <b>${INVITE_DISCOUNT_KRW.toLocaleString('ko-KR')}원</b> 할인 · 그대는 <b>${INVITE_REWARD_NAME}</b> 무료</div>
  </div>
  <p class="nb-invite-desc">이 증표로 들어온 벗은 <b>${INVITE_DISCOUNT_KRW.toLocaleString('ko-KR')}원</b>을 덜 낸다네.<br>벗이 첫 점사(${(INVITE_MIN_ORDER_KRW / 10000)}만원 이상)를 받으면, 그대에게 <b>${INVITE_REWARD_NAME}</b> 보답을 드린다네.</p>
  <div class="nb-invite-actions">
    <button type="button" class="nb-invite-btn" id="nbCopyInviteBtn" data-code="${safeCode}">증표 복사하기</button>
    <button type="button" class="nb-invite-btn kakao" id="nbKakaoInviteBtn" data-code="${safeCode}">카톡으로 보내기</button>
    <a href="/invite" class="nb-invite-btn status" id="nbStatusInviteBtn">내 소개 현황 보기</a>
  </div>
  <p class="nb-invite-toast" id="nbInviteToast" style="display:none">증표 주소가 복사되었습니다.</p>
</div>
`;
}

export const REFERRAL_BADGE_SCRIPT = `
(function(){
  function ensureKakaoSdk(){
    if(!document.getElementById('kakao-js-sdk')){
      var s = document.createElement('script');
      s.id = 'kakao-js-sdk';
      s.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js';
      s.async = true;
      document.head.appendChild(s);
    }
  }
  ensureKakaoSdk();

  function setupInviteShare(){
    var copyBtn = document.getElementById('nbCopyInviteBtn');
    var kakaoBtn = document.getElementById('nbKakaoInviteBtn');
    var toast = document.getElementById('nbInviteToast');
    if(!copyBtn) return;
    var code = copyBtn.getAttribute('data-code');
    var link = location.origin + '/?invite=' + encodeURIComponent(code);

    copyBtn.onclick = function(){
      try{
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(link);
        }else{
          var t = document.createElement('textarea');
          t.value = link;
          document.body.appendChild(t);
          t.select();
          document.execCommand('copy');
          document.body.removeChild(t);
        }
        if(toast) {
          toast.textContent = '증표 주소가 복사되었습니다: ' + link;
          toast.style.display = 'block';
        }
      }catch(e){
        alert('복사하지 못했습니다. 주소: ' + link);
      }
    };

    if(kakaoBtn){
      kakaoBtn.onclick = function(){
        var kKey = (window.KAKAO_JS_KEY || '').trim();
        var kakaoShared = false;
        if(kKey && window.Kakao){
          try{
            if(!window.Kakao.isInitialized()){
              window.Kakao.init(kKey);
            }
            if(window.Kakao.Share && window.Kakao.Share.sendDefault){
              window.Kakao.Share.sendDefault({
                objectType: 'feed',
                content: {
                  title: '늘봄사주 — 벗의 증표',
                  description: '벗은 ${INVITE_DISCOUNT_KRW.toLocaleString('ko-KR')}원 할인, 그대는 ${INVITE_REWARD_NAME} 무료',
                  imageUrl: location.origin + '/assets/신령계문_첫장면.jpg',
                  link: {
                    mobileWebUrl: link,
                    webUrl: link
                  }
                },
                buttons: [
                  {
                    title: '증표 받고 사주 보기',
                    link: {
                      mobileWebUrl: link,
                      webUrl: link
                    }
                  }
                ]
              });
              kakaoShared = true;
            }
          }catch(err){
            kakaoShared = false;
          }
        }
        if(!kakaoShared){
          var text = [
            '벗에게 알려주게',
            '그대의 증표 — ' + code,
            '이 증표로 들어온 벗은 ${INVITE_DISCOUNT_KRW.toLocaleString('ko-KR')}원을 덜 낸다네.',
            '벗이 첫 점사를 받으면, 그대에게 ${INVITE_REWARD_NAME} 보답이 주어진다네.',
            link
          ].join(String.fromCharCode(10));
          if(navigator.share){
            navigator.share({ title: '늘봄사주 벗의 증표', text: text, url: link }).catch(function(){});
          }else{
            copyBtn.click();
            alert('카톡에 붙여넣으실 수 있도록 주소가 복사되었습니다!');
          }
        }
      };
    }
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', setupInviteShare);
  }else{
    setupInviteShare();
  }
})();
`;

/**
 * 상품 목록·첫 화면의 벗 증표 띠.
 *
 * 사장님 결정 (2026-12-10): 광고에는 친구 소개를 넣지 않는다. 사이트에 들어온 사람이
 * 이 띠를 보고 「소개하면 작명·택일까지 무료로 받을 수 있구나」를 알게 한다.
 * 조건(몇 명, 몇만 원 이상)을 숨기면 중요한 조건을 빼먹은 광고가 되므로 함께 적는다.
 * 숫자는 전부 referral.ts 상수에서 온다.
 */
export function renderInviteBar(): string {
  return `<a href="/invite" class="spirits-invite-bar">`
    + `<span class="nb-brk">벗에게 ${INVITE_DISCOUNT_KRW.toLocaleString('ko-KR')}원 할인증표 보내고</span><br>`
    + `<span class="nb-brk">벗 1명마다 ${INVITE_REWARD_NAME},</span> `
    + `<span class="nb-brk">${NAMING_OR_DATE_TIER}명이면 작명·택일 중 하나를 거저 드리지요 →</span>`
    + `<span class="spirits-invite-note">벗이 ${INVITE_MIN_ORDER_KRW / 10000}만원 이상 점사를 받아야 1명으로 셉니다</span>`
    + `</a>`;
}

export const INVITE_BAR_NOTE_CSS = `.spirits-invite-note{display:block;margin-top:3px;font-size:11.5px;font-weight:400;color:#c8c2d4;opacity:.85}`;
