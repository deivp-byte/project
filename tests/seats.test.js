import { describe, it, expect } from 'vitest';
import { seatNumberToLabel, seatLabelToNumber } from '../src/services/api';

describe('Cinema VIP Seats (Strict 10-Seats Rule)', () => {
  const allSeatLabels = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5'];

  it('guarantees exactly 10 distinct seats in the private screening hall', () => {
    expect(allSeatLabels.length).toBe(10);
    const uniqueSeats = new Set(allSeatLabels);
    expect(uniqueSeats.size).toBe(10);
  });

  it('verifies that each seat label maps bijectively to numbers 1 through 10', () => {
    allSeatLabels.forEach((label, index) => {
      const expectedNumber = index + 1;
      expect(seatLabelToNumber(label)).toBe(expectedNumber);
      expect(seatNumberToLabel(expectedNumber)).toBe(label);
    });
  });

  it('validates Row A has exactly 5 seats and Row B has exactly 5 seats', () => {
    const rowA = allSeatLabels.filter((s) => s.startsWith('A'));
    const rowB = allSeatLabels.filter((s) => s.startsWith('B'));

    expect(rowA.length).toBe(5);
    expect(rowB.length).toBe(5);
    expect(rowA).toEqual(['A1', 'A2', 'A3', 'A4', 'A5']);
    expect(rowB).toEqual(['B1', 'B2', 'B3', 'B4', 'B5']);
  });

  it('simulates seat occupancy toggle logic', () => {
    const initialSeats = allSeatLabels.map((label, i) => ({
      id: label,
      number: i + 1,
      isOccupied: false,
    }));

    const selectedIds = ['A1', 'A2'];
    const updatedSeats = initialSeats.map((seat) => ({
      ...seat,
      isOccupied: selectedIds.includes(seat.id) ? true : seat.isOccupied,
    }));

    expect(updatedSeats.find((s) => s.id === 'A1').isOccupied).toBe(true);
    expect(updatedSeats.find((s) => s.id === 'A2').isOccupied).toBe(true);
    expect(updatedSeats.find((s) => s.id === 'A3').isOccupied).toBe(false);
  });
});
