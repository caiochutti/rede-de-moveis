const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    entry: './src/js/main.js',
    output: {
      filename: 'js/bundle.[contenthash].js',
      path: path.resolve(__dirname, 'dist'),
      clean: true,
      assetModuleFilename: 'img/[name][ext]',
    },
    devtool: isProduction ? 'source-map' : 'eval-source-map',
    devServer: {
      static: {
        directory: path.join(__dirname, 'dist'),
      },
      port: 8080,
      hot: true,
      open: true,
      proxy: [
        {
          context: ['/produtos', '/vendas'],
          target: 'http://localhost:3000',
          changeOrigin: true,
        },
      ],
    },
    module: {
      rules: [
        {
          test: /\.css$/i,
          use: isProduction
            ? [MiniCssExtractPlugin.loader, 'css-loader']
            : ['style-loader', 'css-loader'],
        },
        {
          test: /\.(png|jpe?g|gif|webp|svg)$/i,
          type: 'asset/resource',
          generator: {
            filename: 'img/[name][ext]',
          },
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: './src/index.html',
        filename: 'index.html',
        minify: isProduction,
      }),
      new CopyWebpackPlugin({
        patterns: [
          { from: 'src/img', to: 'img' },
        ],
      }),
      ...(isProduction
        ? [new MiniCssExtractPlugin({ filename: 'css/style.[contenthash].css' })]
        : []),
    ],
    resolve: {
      extensions: ['.js'],
    },
  };
};
