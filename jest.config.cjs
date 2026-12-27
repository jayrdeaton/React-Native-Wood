const mock = (name) => `<rootDir>/src/__mocks__/${name}.ts`

module.exports = require('@infinitetoken/jest-config/react-native')({
  moduleNameMapper: {
    '^react-native$': mock('react-native'),
    '^react-native-paper$': mock('react-native-paper'),
    '^react-native-reanimated$': mock('react-native-reanimated'),
    '^react-native-svg$': mock('react-native-svg'),
    '^@shopify/react-native-skia$': mock('rn-skia'),
    '^@rific/auto-paper$': mock('rific-auto-paper'),
    '^@rific/feedback-press$': mock('rific-feedback-press'),
    // Its real measurements, without the rest of it
    '^@tastic/hud/chrome$': '<rootDir>/node_modules/@tastic/hud/src/dialMetrics.ts'
  },
  overrides: { clearMocks: true, transformIgnorePatterns: ['/node_modules/(?!@tastic/hud/|@rific/auto-paper/)'] }
})
