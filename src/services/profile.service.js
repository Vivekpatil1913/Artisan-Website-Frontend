export const profileService = {
  get: async () =>
    Promise.resolve({
      data: { shopName: 'Rutuja Crafts', bank: 'SBI 123456' },
    }),
}
