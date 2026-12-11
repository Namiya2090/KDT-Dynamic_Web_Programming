// Promise를 반환하는 async 함수
async function loadProducts() {
  // products.json 파일을 불러올 때까지 기다렸다가 응답 결과를 response에 대입
  const response = await fetch("./products.json");

  // 응답 결과가 실패면
  if (!response.ok) {
    throw new Error("상품 파일 응답 실패");
  }

  // 응답받은 본문을 자바스크립트 배열, 객체로 변환이 끝날때까지 기다린 뒤 products에 대입
  const products = await response.json();

  // 상품의 종류 갯수와 첫 번째 상품의 이름을 출력
  console.log("상품 수:", products.length);
  console.log("첫 상품:", products[0].name);

  // 상품 데이터를 담은 Promise를 반환
  return products;
}

// 에러 발생 시 에러 메시지 출력
loadProducts().catch((e) => console.error(e.message));

// 1. Chrome 안의 scripts.js에서 fetch로 products.json을 요청
// 2. Live Server가 프로젝트의 products.json을 읽음
// 3. Live Server가 읽은 JSON 데이터를 HTTP 응답으로 전송
// 4. Chrome 안의 scripts.js에서 응답을 배열로 읽고 상품 수와 이름 출력
