import { describe, expect, it } from 'vitest';
import { hasSafetyExclusion, parseDevice } from './device';

describe('parseDevice', () => {
  it('recognises supported models and defaults absent attributes', () => {
    expect(parseDevice('Apple iPhone 13')).toEqual({ brand: 'iphone', model: 'iPhone 13', storage: undefined, condition: 'good condition' });
  });
  it('keeps Samsung storage and condition', () => {
    expect(parseDevice('Samsung Galaxy S22 Ultra 256 Go - excellent')).toMatchObject({ brand: 'samsung', storage: 256, condition: 'excellent condition' });
  });
  it('canonicalises current explicit iPhone and Galaxy families', () => {
    expect(parseDevice('iPhone 16 Pro Max 1 TB')).toMatchObject({ brand: 'iphone', model: 'iPhone 16 Pro Max', storage: 1024 });
    expect(parseDevice('Apple iPhone 16e 128 Go')).toMatchObject({ brand: 'iphone', model: 'iPhone 16e', storage: 128 });
    expect(parseDevice('iPhone Air 256 GB')).toMatchObject({ brand: 'iphone', model: 'iPhone Air', storage: 256 });
    expect(parseDevice('Galaxy Z Fold 6 512 Go')).toMatchObject({ brand: 'samsung', model: 'Galaxy Z Fold 6', storage: 512 });
    expect(parseDevice('Samsung Galaxy S25 Edge 256 GB')).toMatchObject({ brand: 'samsung', model: 'Samsung Galaxy S25 Edge', storage: 256 });
    expect(parseDevice('Samsung Galaxy A56 5G 128 GB')).toMatchObject({ brand: 'samsung', model: 'Samsung Galaxy A56 5G', storage: 128 });
  });
  it('does not identify unsupported phones', () => expect(parseDevice('Google Pixel 9 128GB')).toBeUndefined());
  it('does not value phone accessories as phones', () => {
    expect(parseDevice('Boîte iPhone 13')).toBeUndefined();
    expect(parseDevice('Bateria iPhone 6s')).toBeUndefined();
    expect(parseDevice('Tampa traseira iPhone 15 Pro')).toBeUndefined();
  });
  it('does not value empty packaging or a listing that excludes the phone', () => {
    expect(parseDevice('Boîte vide iPhone 13')).toBeUndefined();
    expect(parseDevice('iPhone 13 - téléphone non inclus')).toBeUndefined();
  });
  it('uses description wording only as a safety veto', () => {
    expect(hasSafetyExclusion('Vendu dans sa boîte avec chargeur')).toBe(false);
    expect(hasSafetyExclusion('Boîte vide, téléphone non inclus')).toBe(true);
  });
  it('does not value broken or parts-only phones', () => {
    expect(parseDevice('iPhone 7 sim HS')).toBeUndefined();
    expect(parseDevice('iPhone 11 pour pièces')).toBeUndefined();
  });
  it('vetoes and grades on accented words', () => {
    expect(parseDevice('iPhone 13 à réparer')).toBeUndefined();
    expect(parseDevice('Écran iPhone 13')).toBeUndefined();
    expect(parseDevice('écouteurs iPhone 13')).toBeUndefined();
    expect(hasSafetyExclusion('Téléphone à réparer, ne charge plus')).toBe(true);
    expect(parseDevice('iPhone 13 128 Go usé')?.condition).toBe('fair condition');
    expect(parseDevice('iPhone 13 128 Go Satisfaisant')?.condition).toBe('fair condition');
    expect(parseDevice('iPhone 13 128 Go Très bon état')?.condition).toBe('excellent condition');
    expect(parseDevice('iPhone 13 128 Go Bon état')?.condition).toBe('good condition');
  });
  it('reads French terabytes and ignores the RAM size', () => {
    expect(parseDevice('iPhone 15 Pro 1 To')?.storage).toBe(1024);
    expect(parseDevice('Samsung Galaxy S22 8 Go RAM 256 Go')?.storage).toBe(256);
  });
  it('keeps Plus variants apart and normalises the spelling', () => {
    expect(parseDevice('Samsung Galaxy S22 Plus 128 Go')?.model).toBe('Samsung Galaxy S22 Plus');
    expect(parseDevice('Samsung Galaxy S22+ 128 Go')?.model).toBe('Samsung Galaxy S22+');
    expect(parseDevice('Samsung Galaxy S22 + facture')?.model).toBe('Samsung Galaxy S22');
    expect(parseDevice('IPHONE 13 PROMAX')?.model).toBe('iPhone 13 Pro Max');
    expect(parseDevice('iphone xs max')?.model).toBe('iPhone XS Max');
    expect(parseDevice('SAMSUNG GALAXY Z FLIP5')?.model).toBe('Samsung Galaxy Z Flip5');
    expect(parseDevice('samsung galaxy a56 5g')?.model).toBe('Samsung Galaxy A56 5G');
  });
});
