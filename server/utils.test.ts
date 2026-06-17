import { describe, it, expect } from 'vitest'
import { stripCodeFences, ensureRenderCall } from './utils'

describe('stripCodeFences', () => {
  it('jsx 코드 펜스를 제거한다', () => {
    const input = '```jsx\nconst A = () => <div />\n```'
    expect(stripCodeFences(input)).toBe('const A = () => <div />')
  })

  it('tsx 코드 펜스를 제거한다', () => {
    const input = '```tsx\nconst A = () => <div />\n```'
    expect(stripCodeFences(input)).toBe('const A = () => <div />')
  })

  it('javascript 코드 펜스를 제거한다', () => {
    const input = '```javascript\nconst x = 1\n```'
    expect(stripCodeFences(input)).toBe('const x = 1')
  })

  it('언어 표시가 없는 코드 펜스도 제거한다', () => {
    const input = '```\nconst x = 1\n```'
    expect(stripCodeFences(input)).toBe('const x = 1')
  })

  it('코드 펜스가 없으면 원본을 반환한다', () => {
    const code = 'const A = () => <div />'
    expect(stripCodeFences(code)).toBe(code)
  })

  it('앞뒤 공백을 제거한다', () => {
    const input = '  \nconst x = 1\n  '
    expect(stripCodeFences(input)).toBe('const x = 1')
  })
})

describe('ensureRenderCall', () => {
  it('render() 호출이 이미 있으면 코드를 그대로 반환한다', () => {
    const code = 'const A = () => <div />\nrender(<A />);'
    expect(ensureRenderCall(code)).toBe(code)
  })

  it('render() 호출이 없으면 컴포넌트 이름으로 render를 추가한다', () => {
    const code = 'const MyButton = () => <button>클릭</button>'
    const result = ensureRenderCall(code)
    expect(result).toContain('render(<MyButton />);')
  })

  it('function 선언 방식의 컴포넌트도 감지한다', () => {
    const code = 'function MyCard() { return <div /> }'
    const result = ensureRenderCall(code)
    expect(result).toContain('render(<MyCard />);')
  })

  it('컴포넌트 이름을 찾을 수 없으면 코드를 그대로 반환한다', () => {
    const code = 'const x = 1'
    expect(ensureRenderCall(code)).toBe(code)
  })
})
