import { Injectable } from '@nestjs/common';
import { CreatePolicyDto } from './dto/create-policy.dto';
import { UpdatePolicyDto } from './dto/update-policy.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Policy, PolicyDocument } from './schema/policy.schema';

@Injectable()
export class PolicyService {
  constructor(
    @InjectModel(Policy.name) private policyModel: Model<PolicyDocument>,
  ) {}
  async create(createPolicyDto: CreatePolicyDto) {
    const { title, policyFor } = createPolicyDto;

    const policies = title.map((t) => ({
      title: t,
      policyFor,
    }));

    return this.policyModel.insertMany(policies);
  }

  async findAll() {
    const policies = await this.policyModel.find().exec();
    // console.log(policies.length);
    return policies;
  }

  async update(id: string, updatePolicyDto: UpdatePolicyDto) {
    try {
      const result = await this.policyModel
        .updateOne({ _id: id }, updatePolicyDto)
        .exec();
      return result;
    } catch (err) {
      console.error(err);
    }
  }

  async remove(id: string) {
    return this.policyModel.deleteOne({ _id: id }).exec();
  }
}
