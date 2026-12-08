const { parsePagination } = require('../src/utils/pagination');

describe('parsePagination', () => {
  it('defaults to the first page of 20', () => {
    expect(parsePagination({})).toEqual({ page: 1, limit: 20, skip: 0 });
  });

  it('works out how many notes to skip', () => {
    expect(parsePagination({ page: '3', limit: '10' })).toEqual({ page: 3, limit: 10, skip: 20 });
  });

  it('accepts the largest limit, 100', () => {
    expect(parsePagination({ limit: '100' }).limit).toBe(100);
  });

  it.each(['0', '-1', '2.5', '1e3', 'two', '', ' 2'])('rejects page=%p', (page) => {
    expect(parsePagination({ page }).error).toBe('page must be a whole number of 1 or more');
  });

  it.each(['0', '101', '10.5', 'all'])('rejects limit=%p', (limit) => {
    expect(parsePagination({ limit }).error).toBe('limit must be a whole number from 1 to 100');
  });

  it('rejects a repeated option (?page=1&page=2 arrives as an array)', () => {
    expect(parsePagination({ page: ['1', '2'] }).error).toBeDefined();
  });

  it('rejects numbers too large to be exact', () => {
    expect(parsePagination({ page: '99999999999999999999' }).error).toBeDefined();
  });
});
