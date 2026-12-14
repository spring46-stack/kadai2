import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

jest.mock('../supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}))

import { supabase } from '../supabase'

function configureSupabase({
  records = [],
  insertedRecord = { id: 'new-record', title: '数学', time: 3 },
  deletedRecord = { id: 'record-1' },
} = {}) {
  const selectRecords = jest.fn().mockResolvedValue({ data: records, error: null })
  const singleInsertedRecord = jest
    .fn()
    .mockResolvedValue({ data: insertedRecord, error: null })
  const selectInsertedRecord = jest
    .fn()
    .mockReturnValue({ single: singleInsertedRecord })
  const insert = jest.fn().mockReturnValue({ select: selectInsertedRecord })
  const maybeSingleDeletedRecord = jest
    .fn()
    .mockResolvedValue({ data: deletedRecord, error: null })
  const selectDeletedRecord = jest
    .fn()
    .mockReturnValue({ maybeSingle: maybeSingleDeletedRecord })
  const eq = jest.fn().mockReturnValue({ select: selectDeletedRecord })
  const remove = jest.fn().mockReturnValue({ eq })

  supabase.from.mockReturnValue({
    select: selectRecords,
    insert,
    delete: remove,
  })

  return { insert, eq, remove }
}

describe('学習記録アプリ', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    configureSupabase()
  })

  it('タイトルを表示する', async () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: '学習記録アプリ' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('学習記録はありません。')).toBeInTheDocument()
  })

  it('登録すると学習記録が1件増える', async () => {
    const user = userEvent.setup()
    const { insert } = configureSupabase({
      records: [{ id: 'record-1', title: '英語', time: 1 }],
    })
    render(<App />)

    await screen.findByText('英語 1時間')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)

    await user.type(screen.getByRole('textbox', { name: '学習内容' }), '数学')
    await user.clear(screen.getByRole('spinbutton', { name: '学習時間' }))
    await user.type(screen.getByRole('spinbutton', { name: '学習時間' }), '3')
    await user.click(screen.getByRole('button', { name: '登録' }))

    expect(await screen.findByText('数学 3時間')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(insert).toHaveBeenCalledWith({ title: '数学', time: 3 })
  })

  it('削除すると学習記録が1件減る', async () => {
    const user = userEvent.setup()
    const { eq } = configureSupabase({
      records: [
        { id: 'record-1', title: '記録1', time: 2 },
        { id: 'record-2', title: '記録2', time: 4 },
      ],
      deletedRecord: { id: 'record-1' },
    })
    render(<App />)

    const list = await screen.findByRole('list', { name: '学習記録一覧' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: '記録1を削除' }))

    await waitFor(() => {
      expect(within(list).getAllByRole('listitem')).toHaveLength(1)
    })
    expect(within(list).queryByText('記録1 2時間')).not.toBeInTheDocument()
    expect(eq).toHaveBeenCalledWith('id', 'record-1')
  })

  it('学習内容を入力せずに登録するとエラーを表示する', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByText('学習記録はありません。')
    await user.click(screen.getByRole('button', { name: '登録' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '学習内容を入力してください。',
    )
  })
})
