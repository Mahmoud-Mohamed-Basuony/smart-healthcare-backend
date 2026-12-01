class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
    excludedFields.forEach((el) => delete queryObj[el]);

    if (queryObj.governorate) {
      queryObj['clinicAddress.governorate'] = queryObj.governorate;
      delete queryObj.governorate;
    }
    if (queryObj.area) {
      queryObj['clinicAddress.area'] = queryObj.area;
      delete queryObj.area;
    }

    
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  search() {
    if (this.queryString.search) {
      const keyword = this.queryString.search.trim();
      this.query = this.query.find({
        $or: [
          { name: { $regex: keyword, $options: 'i' } },
          { speciality: { $regex: keyword, $options: 'i' } },
          { degree: { $regex: keyword, $options: 'i' } },
          { 'clinicAddress.governorate': { $regex: keyword, $options: 'i' } },
          { 'clinicAddress.area': { $regex: keyword, $options: 'i' } },
        ],
      });
    }
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-averageRating -createdAt');
    }
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  paginate() {
    const page = parseInt(this.queryString.page, 10) || 1;
    const limit = parseInt(this.queryString.limit, 10) || 10;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

module.exports = APIFeatures;