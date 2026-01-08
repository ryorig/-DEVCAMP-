// 住所から座標を取得するサービス
export class GeocodingService {
  // OpenStreetMapのNominatim APIを使用して住所から座標を取得
  static async getCoordinatesFromAddress(address: string): Promise<{ latitude: number; longitude: number } | null> {
    try {
      const encodedAddress = encodeURIComponent(address)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&limit=1&countrycodes=jp`
      )
      
      if (!response.ok) {
        throw new Error('Geocoding API request failed')
      }
      
      const data = await response.json()
      
      if (data && data.length > 0) {
        return {
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon)
        }
      }
      
      return null
    } catch (error) {
      console.error('Error geocoding address:', error)
      return null
    }
  }

  // 座標から住所を取得（逆ジオコーディング）
  static async getAddressFromCoordinates(latitude: number, longitude: number): Promise<string | null> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      )
      
      if (!response.ok) {
        throw new Error('Reverse geocoding API request failed')
      }
      
      const data = await response.json()
      
      if (data && data.display_name) {
        return data.display_name
      }
      
      return null
    } catch (error) {
      console.error('Error reverse geocoding coordinates:', error)
      return null
    }
  }

  // 住所の妥当性をチェック
  static validateAddress(address: string): boolean {
    if (!address || address.trim().length === 0) {
      return false
    }
    
    // 基本的な住所パターンをチェック（都道府県、市区町村、番地など）
    const addressPattern = /^[^0-9]*[0-9].*$/
    return addressPattern.test(address.trim())
  }
}
