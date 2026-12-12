import { describe, it, expect } from 'vitest';
import { SKENARIO, useScenario } from './scenario';

describe('store skenario global', () => {
  it('ada 6 pilihan: 5 modul + Disease X', () => {
    expect(SKENARIO.map((s) => s.id)).toEqual(['dbd', 'ispa', 'lepto-banjir', 'campak-klb', 'covid-delta', 'disease-x-sedang']);
  });

  it('default pandemi Delta 10 Jun 2021, S = 3', () => {
    const s = useScenario.getState();
    expect(s.scenarioId).toBe('covid-delta');
    expect(s.simulationDate).toBe('2021-06-10');
    expect(s.cadanganS).toBe(3);
  });

  it('setScenario mereset tanggal ke default modul', () => {
    useScenario.getState().setScenario('dbd');
    expect(useScenario.getState().simulationDate).toBe('2027-02-01');
    useScenario.getState().setScenario('covid-delta');
    expect(useScenario.getState().simulationDate).toBe('2021-06-10');
    useScenario.getState().setScenario('disease-x-sedang');
    expect(useScenario.getState().simulationDate).toBe('2021-06-10');
  });

  it('S dibatasi 0–14', () => {
    useScenario.getState().setCadanganS(20);
    expect(useScenario.getState().cadanganS).toBe(14);
    useScenario.getState().setCadanganS(-2);
    expect(useScenario.getState().cadanganS).toBe(0);
  });
});
