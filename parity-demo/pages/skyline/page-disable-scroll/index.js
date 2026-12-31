Page({
  data: {
    scrollCount: 0,
    rows: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  },
  onPageScroll() {
    this.setData({ scrollCount: this.data.scrollCount + 1 })
  },
})
