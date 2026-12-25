# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## study-07: 쇼핑 리스트 앱

`index.html`을 브라우저에서 바로 엽니다. 서버, 빌드, 외부 라이브러리가 없습니다.

- `app.js`는 일반 `<script>`로 둡니다. `file://`에서는 ES 모듈이 막힐 수 있습니다.
- 모든 변경은 `update(next)`를 거칩니다. 저장에 성공했을 때만 `items`를 바꾸고, 목록 전체를 다시 그립니다.
- 데이터는 `localStorage`의 `shopping-list:v1`에 `[{ id, text, checked }]`로 저장합니다. 형식을 바꾸면 이전 데이터를 옮기는 코드가 필요합니다.
- 사용자가 쓴 글은 `textContent`로만 넣습니다.
