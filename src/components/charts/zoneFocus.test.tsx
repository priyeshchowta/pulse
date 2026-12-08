import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it } from "vitest"
import { useFocusedZone, ZoneFocusProvider, ZoneRowItem } from "./zoneFocus"

afterEach(cleanup)

const Probe = () => <p data-testid="focus">{String(useFocusedZone())}</p>

it("tapping a zone row focuses it, tapping again clears it, and another zone replaces it", () => {
  render(
    <ZoneFocusProvider>
      <Probe />
      <ul>
        <ZoneRowItem zone={3} label="Zone 3">three</ZoneRowItem>
        <ZoneRowItem zone={4} label="Zone 4">four</ZoneRowItem>
      </ul>
    </ZoneFocusProvider>,
  )
  const focus = () => screen.getByTestId("focus").textContent
  expect(focus()).toBe("null")
  fireEvent.click(screen.getByText("three"))
  expect(focus()).toBe("3")
  fireEvent.click(screen.getByText("four"))
  expect(focus()).toBe("4")
  fireEvent.click(screen.getByText("four"))
  expect(focus()).toBe("null")
})

it("is a plain list item outside a provider, and for the below-Zone-1 row", () => {
  render(
    <ul>
      <ZoneRowItem zone={2} label="Zone 2">two</ZoneRowItem>
    </ul>,
  )
  expect(screen.queryByRole("button")).toBeNull()
  cleanup()
  render(
    <ZoneFocusProvider>
      <ul>
        <ZoneRowItem zone={0} label="Zone 0">zero</ZoneRowItem>
      </ul>
    </ZoneFocusProvider>,
  )
  expect(screen.queryByRole("button")).toBeNull()
})
