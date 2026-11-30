import { PassThrough } from 'node:stream'
import React, { useState } from 'react'
import { render, Text, useApp, useInput } from 'ink'
import { TextInput } from '@inkjs/ui'
import { describe, expect, it } from 'vitest'
import { shouldQuitOnInput, TextEntryProvider, useTextEntry } from './useTextEntry.js'

function createTTY() {
  const stdin = new PassThrough()
  const stdout = new PassThrough()
  Object.assign(stdin, {
    isTTY: true,
    setRawMode: () => {},
    ref: () => {},
    unref: () => {},
  })
  Object.assign(stdout, { isTTY: true, columns: 80 })
  return { stdin, stdout }
}

function PromptField({ onChange }: { onChange: (value: string) => void }) {
  useTextEntry(true)
  return React.createElement(TextInput, { onChange })
}

function Shell({
  onQuit,
  onChange,
}: {
  onQuit: () => void
  onChange: (value: string) => void
}) {
  const { exit } = useApp()
  const [textEntry, setTextEntry] = useState(false)

  useInput((input) => {
    if (shouldQuitOnInput(input, textEntry)) {
      onQuit()
      exit()
    }
  })

  return React.createElement(TextEntryProvider, {
    setActive: setTextEntry,
    children: React.createElement(
      React.Fragment,
      null,
      React.createElement(PromptField, { onChange }),
      textEntry ? React.createElement(Text, null, 'READY') : null,
    ),
  })
}

describe('shouldQuitOnInput', () => {
  it('quits on q when no text field is active', () => {
    expect(shouldQuitOnInput('q', false)).toBe(true)
  })

  it('does not quit on q while a prompt is being typed', () => {
    expect(shouldQuitOnInput('q', true)).toBe(false)
  })

  it('does not treat other characters as quit', () => {
    expect(shouldQuitOnInput('a', false)).toBe(false)
    expect(shouldQuitOnInput('Q', false)).toBe(false)
    expect(shouldQuitOnInput('sq', false)).toBe(false)
  })

  it('types q into a prompt instead of quitting the TUI', async () => {
    const { stdin, stdout } = createTTY()
    let frames = ''
    stdout.on('data', (chunk: Buffer) => {
      frames += chunk.toString()
    })

    let quit = false
    let typed = ''
    const instance = render(
      React.createElement(Shell, {
        onQuit: () => {
          quit = true
        },
        onChange: (value: string) => {
          typed = value
        },
      }),
      {
        stdin: stdin as unknown as NodeJS.ReadStream,
        stdout: stdout as unknown as NodeJS.WriteStream,
        exitOnCtrlC: false,
        patchConsole: false,
      },
    )

    try {
      const ready = new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`text entry did not activate: ${frames}`)), 2000)
        const check = () => {
          if (!frames.includes('READY')) return
          clearTimeout(timer)
          stdout.off('data', check)
          resolve()
        }
        stdout.on('data', check)
        check()
      })

      await ready
      stdin.write('q')
      await new Promise((resolve) => setTimeout(resolve, 100))

      expect(quit).toBe(false)
      expect(typed).toBe('q')
    } finally {
      instance.unmount()
    }
  })
})
